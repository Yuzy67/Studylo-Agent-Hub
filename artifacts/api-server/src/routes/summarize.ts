import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post("/summarize", async (req, res) => {
  try {
    const { notes } = req.body as { notes: string };

    if (!notes) {
      res.status(400).json({ error: "notes content is required" });
      return;
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a note summarizer. Given raw notes or text, produce a structured analysis. Return ONLY valid JSON with this exact structure:
{
  "summary": "A clear, concise paragraph summarizing the main points",
  "bulletPoints": ["key point 1", "key point 2", "key point 3", "key point 4", "key point 5"],
  "keyTerms": ["term1", "term2", "term3", "term4", "term5"]
}
No markdown, no explanation, just JSON.`,
        },
        {
          role: "user",
          content: notes,
        },
      ],
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0]?.message?.content;
    if (!raw) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    const parsed = JSON.parse(raw) as {
      summary: string;
      bulletPoints: string[];
      keyTerms: string[];
    };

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
