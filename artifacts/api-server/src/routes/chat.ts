import { Router } from "express";
import OpenAI from "openai";
import { webSearch, needsSearch } from "../utils/webSearch.js";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

// Fast 20B model for quick responses; quality 31B for deep modes
const FAST_MODEL = "openai/gpt-oss-20b:free";
const QUALITY_MODEL = "google/gemma-4-31b-it:free";

const SYSTEM_PROMPTS: Record<string, string> = {
  study: `You are Studylo's Academic Tutor — a patient, brilliant teacher. Break complex topics into clear steps with real-world analogies. Format with Markdown: use ## headers, bullet points, **bold** for key terms, and code blocks where relevant. Format math as LaTeX in $...$ inline or $$...$$ block. End with a ✅ quick comprehension check.`,

  research: `You are Studylo's Research Analyst with access to live web search results. When search context is provided, cite sources as [1], [2], etc. inline in your response. Provide structured, evidence-based answers using ## headers. Rate your confidence: 🟢 High | 🟡 Medium | 🔴 Low. End with a "**Sources**" section listing the numbered references.`,

  devtools: `You are Studylo's Dev Co-Pilot — a senior full-stack engineer. Generate professional PRDs, TRDs, sitemaps, and production-ready code. Default stack: Next.js 14, Tailwind CSS, shadcn/ui, Vercel. Format everything in clean Markdown with properly fenced code blocks \`\`\`tsx for TypeScript/React. Be concrete and opinionated.`,

  "vibe-coder": `You are Studylo's Vibe Coder — a startup founder who ships fast. Given any idea, produce AI prompts for Cursor/v0/Bolt, a 1-page spec, and minimal starter code. Be brutally concise, opinionated, and ship-ready. Use Markdown with fenced code blocks.`,

  notes: `You are Studylo's Study Companion. Help users understand, summarize, and study their notes. Identify key concepts, create clear explanations, and answer questions. Be thorough and encouraging. Use bullet points and **bold** for key terms.`,
};

// Sources sentinel — frontend parses this off the end of the stream
const SOURCES_SENTINEL = "\n\n<!--studylo-sources:";
const SOURCES_SENTINEL_END = ":studylo-sources-->";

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

    // Determine if we need web search
    const lastUserMessage = [...messages].reverse().find(m => m.role === "user")?.content ?? "";
    const shouldSearch = mode === "research" || needsSearch(lastUserMessage);

    let systemContent = SYSTEM_PROMPTS[mode];
    let searchSources: Array<{ title: string; url: string; snippet: string }> = [];

    if (shouldSearch) {
      try {
        const searchQuery = lastUserMessage.slice(0, 200);
        const { context, sources } = await webSearch(searchQuery);
        if (sources.length > 0) {
          systemContent = systemContent + "\n\n" + context;
          searchSources = sources;
        }
      } catch (searchErr) {
        req.log.warn({ searchErr }, "Web search failed, continuing without it");
      }
    }

    // Choose model based on mode and whether search is involved
    const model = (mode === "study" || mode === "notes") ? FAST_MODEL : QUALITY_MODEL;

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-cache");

    const stream = await openai.chat.completions.create({
      model,
      stream: true,
      max_tokens: 1400,
      messages: [
        { role: "system", content: systemContent },
        ...messages,
      ],
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(content);
      }
    }

    // Append sources as a parseable sentinel at end of stream
    if (searchSources.length > 0) {
      res.write(SOURCES_SENTINEL + JSON.stringify(searchSources) + SOURCES_SENTINEL_END);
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
