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

router.post("/flashcards", async (req, res) => {
  try {
    const { notes, count = 8 } = req.body as { notes: string; count?: number };
    if (!notes) { res.status(400).json({ error: "notes content is required" }); return; }

    const clampedCount = Math.min(Math.max(count, 3), 15);

    const response = await openai.chat.completions.create({
      model: MODEL,
      max_tokens: 1200,
      messages: [
        {
          role: "system",
          content: `You are a flashcard generator. Generate exactly ${clampedCount} flashcard pairs from the provided notes. Return ONLY raw JSON — no markdown, no code fences, no explanation. Format: {"flashcards":[{"id":"1","front":"question","back":"answer"},...]}`,
        },
        { role: "user", content: `Generate ${clampedCount} flashcards:\n\n${notes}` },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "";
    const parsed = extractJSON(raw) as { flashcards?: Array<{ id: string; front: string; back: string }> } | null;

    if (!parsed?.flashcards || !Array.isArray(parsed.flashcards)) {
      res.status(500).json({ error: "Invalid response format from AI" });
      return;
    }

    res.json({ flashcards: parsed.flashcards.map((c, i) => ({ id: c.id || String(i + 1), front: c.front, back: c.back })) });
  } catch (err: unknown) {
    req.log.error({ err }, "Flashcards error");
    res.status(500).json({ error: "Failed to generate flashcards" });
  }
});

export default router;
