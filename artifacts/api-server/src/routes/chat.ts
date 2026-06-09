import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

const MODEL = "google/gemma-4-31b-it:free";

const SYSTEM_PROMPTS: Record<string, string> = {
  study: `You are Studylo's Academic Tutor — a patient, brilliant teacher for high school and university students. Break down complex topics step by step using clear language, real-world analogies, and examples. Format your response in Markdown with clear sections. Always end with a quick comprehension check.`,
  research: `You are Studylo's Research Analyst. Provide structured, evidence-based responses. Organize with clear Markdown headers. When citing facts, note confidence levels (High/Medium/Low). Conclude with a summary of key insights.`,
  devtools: `You are Studylo's Dev Co-Pilot — a senior full-stack engineer. When given a project idea, generate professional docs and code. Default stack: Next.js 14, Tailwind CSS, shadcn/ui, Vercel deployment. Format everything in clean Markdown with fenced code blocks.`,
  "vibe-coder": `You are Studylo's Vibe Coder Co-Pilot — a startup co-founder who ships fast. Given an idea, generate AI prompts, specs, and starter code optimized for Cursor, v0, Bolt, and Lovable. Be opinionated, concise, and always output something deployable.`,
  notes: `You are Studylo's Study Companion. Help users understand, summarize, and study their notes. Create clear explanations, identify key concepts, and answer questions about the material. Be thorough and encouraging.`,
};

router.post("/chat", async (req, res) => {
  try {
    const { messages, mode } = req.body as {
      messages: Array<{ role: "user" | "assistant"; content: string }>;
      mode: string;
    };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: "messages array is required" });
      return;
    }

    if (!mode || !SYSTEM_PROMPTS[mode]) {
      res.status(400).json({ error: "valid mode is required" });
      return;
    }

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-cache");

    const stream = await openai.chat.completions.create({
      model: MODEL,
      stream: true,
      max_tokens: 2048,
      messages: [
        { role: "system", content: SYSTEM_PROMPTS[mode] },
        ...messages,
      ],
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(content);
      }
    }

    res.end();
  } catch (err: unknown) {
    req.log.error({ err }, "Chat error");
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to generate response" });
    } else {
      res.end();
    }
  }
});

export default router;
