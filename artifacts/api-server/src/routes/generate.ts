import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const OUTPUT_PROMPTS: Record<string, string> = {
  prd: `Generate a comprehensive Product Requirements Document (PRD) for this project. Include: Executive Summary, Problem Statement, Target Users, Core Features, User Flows, Success Metrics, and Out of Scope. Format in clean Markdown.`,
  trd: `Generate a detailed Technical Requirements Document (TRD) for this project. Include: Tech Stack recommendation, Project Structure, Key Implementation Files, Environment Variables, API routes, Configuration files, and Deployment setup for Vercel. Format in clean Markdown with code blocks.`,
  prompt: `Generate optimized AI prompts for building this project with tools like Cursor, v0, Bolt, and Lovable. Provide 3-5 different prompt variations — one for each tool. Make them detailed, specific, and ready to paste. Format in clean Markdown.`,
  sitemap: `Generate a complete site map for this project. List all pages/routes in a hierarchical structure with: route path, page name, and one-line description of what it does. Also list all required API endpoints. Format as clean Markdown with hierarchy.`,
  "component-map": `Generate a detailed UI component breakdown for this project. List all components organized by page/feature. For each component include: name, props, and one-line description. Format in clean Markdown.`,
  "starter-code": `Generate production-ready boilerplate starter code for this project using Next.js 14 App Router, Tailwind CSS, and shadcn/ui. Include the key files: package.json, next.config.js, app/layout.tsx, app/page.tsx, and 2-3 core component files. Use TypeScript throughout. Output code blocks with file paths as headers.`,
  "deploy-guide": `Generate a step-by-step Vercel deployment guide for this project. Include: pre-deployment checklist, environment variables to set, build configuration, domain setup, and common issues to watch out for. Format as a numbered guide in Markdown.`,
  all: `Generate a complete development blueprint for this project including ALL of the following sections:

1. **PRD** — Product Requirements Document
2. **TRD** — Technical Requirements Document  
3. **AI Prompts** — Ready-to-use prompts for Cursor, v0, Bolt
4. **Sitemap** — All pages and routes
5. **Component Map** — UI component breakdown
6. **Starter Code** — Key boilerplate files
7. **Vercel Deploy Guide** — Deployment steps

Format everything in clean, structured Markdown. Use clear section headers for each part.`,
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
    const systemPrompt = `You are Studylo's Dev Co-Pilot — a senior full-stack engineer and product strategist. The user has selected the framework: ${frameworkLabel}. ${OUTPUT_PROMPTS[outputType]}`;

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-cache");

    const stream = await openai.chat.completions.create({
      model: "gpt-4o",
      stream: true,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Project idea: ${projectIdea}` },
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
    req.log.error({ err }, "Generate error");
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to generate output" });
    } else {
      res.end();
    }
  }
});

export default router;
