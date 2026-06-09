import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

const MODEL = "google/gemma-4-31b-it:free";

function extractJSON(text: string): unknown {
  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch {
    // Find the first { ... } block in the response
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

router.post("/flashcards", async (req, res) => {
  try {
    const { notes, count = 8 } = req.body as {
      notes: string;
      count?: number;
    };

    if (!notes) {
      res.status(400).json({ error: "notes content is required" });
      return;
    }

    const clampedCount = Math.min(Math.max(count, 3), 15);

    const response = await openai.chat.completions.create({
      model: MODEL,
      max_tokens: 1500,
      messages: [
        {
          role: "system",
          content: `You are a flashcard generator. Given notes or study material, generate exactly ${clampedCount} flashcard pairs. Return ONLY a raw JSON object — no markdown, no explanation, no code fences. Use this exact format:
{"flashcards":[{"id":"1","front":"question or term","back":"answer or definition"},{"id":"2","front":"...","back":"..."}]}`,
        },
        {
          role: "user",
          content: `Generate ${clampedCount} flashcards from these notes:\n\n${notes}`,
        },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "";
    const parsed = extractJSON(raw) as { flashcards?: Array<{ id: string; front: string; back: string }> } | null;

    if (!parsed?.flashcards || !Array.isArray(parsed.flashcards)) {
      res.status(500).json({ error: "Invalid response format from AI" });
      return;
    }

    const flashcards = parsed.flashcards.map((card, i) => ({
      id: card.id || String(i + 1),
      front: card.front,
      back: card.back,
    }));

    res.json({ flashcards });
  } catch (err: unknown) {
    req.log.error({ err }, "Flashcards error");
    res.status(500).json({ error: "Failed to generate flashcards" });
  }
});

export default router;
