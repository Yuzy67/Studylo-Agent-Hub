import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

const MODEL = "google/gemma-4-31b-it:free";

function extractJSON(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      try {
        return JSON.parse(text.slice(start, end + 1));
      } catch {
        // fall through
      }
    }
    return null;
  }
}

router.post("/summarize", async (req, res) => {
  try {
    const { notes } = req.body as { notes: string };

    if (!notes) {
      res.status(400).json({ error: "notes content is required" });
      return;
    }

    const response = await openai.chat.completions.create({
      model: MODEL,
      max_tokens: 800,
      messages: [
        {
          role: "system",
          content: `You are a note summarizer. Given raw notes or text, produce a structured analysis. Return ONLY a raw JSON object — no markdown, no explanation, no code fences. Use this exact format:
{"summary":"A clear concise paragraph summarizing main points","bulletPoints":["key point 1","key point 2","key point 3","key point 4","key point 5"],"keyTerms":["term1","term2","term3","term4","term5"]}`,
        },
        {
          role: "user",
          content: `Summarize these notes:\n\n${notes}`,
        },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "";
    const parsed = extractJSON(raw) as {
      summary?: string;
      bulletPoints?: string[];
      keyTerms?: string[];
    } | null;

    if (!parsed?.summary) {
      res.status(500).json({ error: "Invalid response format from AI" });
      return;
    }

    res.json({
      summary: parsed.summary || "",
      bulletPoints: parsed.bulletPoints || [],
      keyTerms: parsed.keyTerms || [],
    });
  } catch (err: unknown) {
    req.log.error({ err }, "Summarize error");
    res.status(500).json({ error: "Failed to summarize notes" });
  }
});

export default router;
