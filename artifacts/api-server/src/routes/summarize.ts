import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

const MODEL = "openai/gpt-oss-20b:free";

function extractJSON(text: string): unknown {
  try { return JSON.parse(text); } catch { /* fall through */ }
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end > start) {
    try { return JSON.parse(text.slice(start, end + 1)); } catch { /* fall through */ }
  }
  return null;
}

router.post("/summarize", async (req, res) => {
  try {
    const { notes } = req.body as { notes: string };
    if (!notes) { res.status(400).json({ error: "notes content is required" }); return; }

    const response = await openai.chat.completions.create({
      model: MODEL,
      max_tokens: 700,
      messages: [
        {
          role: "system",
          content: `You are a note summarizer. Return ONLY raw JSON — no markdown, no code fences. Format: {"summary":"concise paragraph","bulletPoints":["point1","point2","point3","point4","point5"],"keyTerms":["term1","term2","term3","term4","term5"]}`,
        },
        { role: "user", content: `Summarize:\n\n${notes}` },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "";
    const parsed = extractJSON(raw) as { summary?: string; bulletPoints?: string[]; keyTerms?: string[] } | null;

    if (!parsed?.summary) { res.status(500).json({ error: "Invalid response format" }); return; }

    res.json({ summary: parsed.summary, bulletPoints: parsed.bulletPoints ?? [], keyTerms: parsed.keyTerms ?? [] });
  } catch (err: unknown) {
    req.log.error({ err }, "Summarize error");
    res.status(500).json({ error: "Failed to summarize notes" });
  }
});

export default router;
