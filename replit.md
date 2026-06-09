# Studylo

An AI-powered study and dev companion for students and builders — featuring streaming chat, Dev Co-Pilot doc generation, Smart Notes with flashcards, and a Study Assistant.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/studylo run dev` — run the frontend (port 18856)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite (Wouter routing, Zustand state, TanStack Query)
- API: Express 5 (streaming with OpenAI Node SDK)
- AI: OpenAI gpt-4o (chat/generate) + gpt-4o-mini (flashcards/summarize)
- Styling: Tailwind CSS v4, Syne + DM Sans + JetBrains Mono fonts
- No database — all chat history is session-only (cleared on page refresh)
- Validation: Zod (`zod/v4`), API codegen via Orval

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `artifacts/studylo/src/pages/` — Home, Chat, DevTools, Study, Notes
- `artifacts/studylo/src/components/layout.tsx` — sidebar + settings modal
- `artifacts/studylo/src/lib/store.ts` — Zustand stores (chat session-only, profile persisted)
- `artifacts/api-server/src/routes/` — chat, generate, flashcards, summarize routes

## Architecture decisions

- **No database**: Chat history uses Zustand without persist middleware — cleared on refresh. User profile (name, default mode) is persisted via localStorage only.
- **Streaming**: `/api/chat` and `/api/generate` return chunked text streams; frontend reads with ReadableStream + TextDecoder. React Query is used only for JSON endpoints (flashcards, summarize).
- **Session isolation**: Each user gets fresh chat history per browser session. No server-side session storage means zero cross-user data leakage.
- **OpenAI models**: gpt-4o for chat/generate (quality matters), gpt-4o-mini for flashcards/summarize (cost optimization).

## Product

- **Home**: Landing with animated orbs, mode chip selector, chat input that spawns a new session
- **Chat** (`/chat`): Streaming AI chat with 5 modes (Study / Research / Dev Tools / Vibe Coder / Notes), session sidebar, markdown rendering, copy + regenerate
- **Dev Tools** (`/dev-tools`): Streaming PRD/TRD/prompt/sitemap/code generation with download-as-.md
- **Study** (`/study`): Subject-specific Q&A with step-by-step responses and follow-up questions
- **Notes** (`/notes`): Paste notes → AI summary + key terms / flip-card flashcard deck

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Do NOT use `persist` middleware for chat sessions — that would persist history across reloads and let others see it
- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`
- `POST /api/chat` and `POST /api/generate` are streaming — do not use react-query mutations for them; use raw fetch + ReadableStream

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
