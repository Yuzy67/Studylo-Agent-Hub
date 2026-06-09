import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPTS: Record<string, string> = {
  study: `You are Studylo's Academic Tutor — a patient, brilliant teacher for high school and university students. Break down complex topics step by step. Use clear language, real-world analogies, and examples. Format math equations with LaTeX notation wrapped in $...$ for inline and $$...$$ for block. Always check for understanding at the end.`,
  research: `You are Studylo's Research Analyst. Answer with cited reasoning steps. Provide structured, evidence-based responses. When referencing facts, note your confidence level. Organize responses with clear sections using markdown headers.`,
  devtools: `You are Studylo's Dev Co-Pilot — a senior full-stack engineer and product strategist. When given a project idea, generate professional PRDs, TRDs, sitemaps, component maps, and production-ready boilerplate. Default stack: Next.js 14, Tailwind CSS, shadcn/ui, Vercel. All code must be ready for Vercel deployment. Output in clean Markdown with fenced code blocks.`,
  "vibe-coder": `You are Studylo's Vibe Coder Co-Pilot — a startup co-founder and tech architect who speaks plainly and ships fast. When given an idea, generate AI prompts, project specs, and starter code optimized for tools like Cursor, v0, Bolt, and Lovable. Be opinionated, be concise, and always output something deployable.`,
  notes: `You are Studylo's Note Summarizer and Study Companion. Help users understand, summarize, and study their notes. Create clear explanations, identify key concepts, and answer questions about the material. Be encouraging and thorough.`,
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

    const systemPrompt = SYSTEM_PROMPTS[mode];

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-cache");

    const stream = await openai.chat.completions.create({
      model: "gpt-4o",
      stream: true,
      messages: [
        { role: "system", content: systemPrompt },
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
