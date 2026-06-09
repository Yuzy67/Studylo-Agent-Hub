import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

const MODEL = "google/gemma-4-31b-it:free";

const OUTPUT_PROMPTS: Record<string, string> = {
  prd: `Generate a comprehensive Product Requirements Document (PRD). Include: Executive Summary, Problem Statement, Target Users, Core Features, User Flows, Success Metrics, and Out of Scope. Format in clean Markdown.`,
  trd: `Generate a detailed Technical Requirements Document (TRD). Include: Tech Stack recommendation, Project Structure, Key Implementation Files, Environment Variables, API routes, and Deployment setup for Vercel. Format in Markdown with code blocks.`,
  prompt: `Generate optimized AI prompts for Cursor, v0, Bolt, and Lovable. Provide 4 distinct prompt variations — one per tool. Make them detailed and ready to paste. Format in Markdown.`,
  sitemap: `Generate a complete site map. List all pages/routes hierarchically with: route path, page name, and one-line description. Also list required API endpoints. Format in Markdown.`,
  "component-map": `Generate a detailed UI component breakdown organized by page/feature. For each component include: name, props, and one-line description. Format in Markdown.`,
  "starter-code": `Generate production-ready boilerplate using Next.js 14 App Router, Tailwind CSS, and shadcn/ui. Include: package.json, next.config.js, app/layout.tsx, app/page.tsx, and 2-3 core component files. Use TypeScript throughout with file paths as headers.`,
  "deploy-guide": `Generate a step-by-step Vercel deployment guide including: pre-deployment checklist, environment variables, build configuration, domain setup, and common troubleshooting. Format as a numbered Markdown guide.`,
  all: `Generate a complete development blueprint with ALL sections:\n1. **PRD** — Product Requirements\n2. **TRD** — Technical Requirements\n3. **AI Prompts** — For Cursor, v0, Bolt\n4. **Sitemap** — All pages/routes\n5. **Component Map** — UI breakdown\n6. **Starter Code** — Key boilerplate\n7. **Vercel Deploy Guide** — Deployment steps\n\nFormat in structured Markdown with clear section headers.`,
};

router.post("/generate", async (req, res) => {
  try {
    const { projectIdea, outputType, framework = "nextjs" } = req.body as {
      projectIdea: string;
      outputType: string;
      framework?: string;
    };

    if (!projectIdea) {
      res.status(400).json({ error: "projectIdea is required" });
      return;
    }
    if (!outputType || !OUTPUT_PROMPTS[outputType]) {
      res.status(400).json({ error: "valid outputType is required" });
      return;
    }

    const frameworkMap: Record<string, string> = {
      nextjs: "Next.js 14 (App Router)",
      react: "React with Vite",
      vue: "Vue 3 with Vite",
      vanilla: "Vanilla HTML/CSS/JavaScript",
    };

    const frameworkLabel = frameworkMap[framework] || frameworkMap.nextjs;
    const systemPrompt = `You are Studylo's Dev Co-Pilot — a senior full-stack engineer. Framework: ${frameworkLabel}. ${OUTPUT_PROMPTS[outputType]}`;

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-cache");

    const stream = await openai.chat.completions.create({
      model: MODEL,
      stream: true,
      max_tokens: 2000,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Project idea: ${projectIdea}` },
      ],
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) res.write(content);
    }
    res.end();
  } catch (err: unknown) {
    req.log.error({ err }, "Generate error");
    if (!res.headersSent) res.status(500).json({ error: "Failed to generate output" });
    else res.end();
  }
});

export default router;
