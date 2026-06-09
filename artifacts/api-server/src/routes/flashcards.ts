import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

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

    const clampedCount = Math.min(Math.max(count, 3), 20);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a flashcard generator. Given notes or study material, generate exactly ${clampedCount} high-quality flashcard pairs. Each flashcard should test a specific concept, fact, or definition from the material. Return ONLY valid JSON with this structure: {"flashcards": [{"id": "1", "front": "question or term", "back": "answer or definition"}, ...]}. No markdown, no explanation, just the JSON.`,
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

    const parsed = JSON.parse(raw) as { flashcards: Array<{ id: string; front: string; back: string }> };

    if (!parsed.flashcards || !Array.isArray(parsed.flashcards)) {
      res.status(500).json({ error: "Invalid response format" });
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
