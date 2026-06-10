---
name: Clerk auth setup
description: Replit-managed Clerk auth wired into Studylo — routing, appearance, and gotchas.
---

# Clerk Auth — Studylo

Clerk is provisioned (appId: app_3Ewg7yYZNqcpIF5ED9AC4v3c1FV). Secrets auto-set: CLERK_SECRET_KEY, CLERK_PUBLISHABLE_KEY, VITE_CLERK_PUBLISHABLE_KEY.

## Route structure
- `/` → LandingRedirect (signed-out shows landing page, signed-in redirects to `/home`)
- `/sign-in/*?` → Clerk SignIn component (routing="path")
- `/sign-up/*?` → Clerk SignUp component (routing="path")
- `/home`, `/chat`, `/dev-tools`, `/study`, `/notes` → AppRoute (signed-in shows Layout+page, signed-out redirects to `/`)

**Why:** The skill requires `/*?` optional wildcard — not `/sign-in/*` or named params — to match OAuth sub-paths like `/sign-in/sso-callback`.

## Key implementation rules
- `publishableKeyFromHost(window.location.hostname, import.meta.env.VITE_CLERK_PUBLISHABLE_KEY)` — never use raw env var
- `proxyUrl={import.meta.env.VITE_CLERK_PROXY_URL}` — unconditional, empty in dev (intentional)
- `clerkProxyMiddleware` mounted BEFORE cors/body parsers in app.ts
- `@layer theme, base, clerk, components, utilities;` must come BEFORE `@import "tailwindcss"` in index.css
- `tailwindcss({ optimize: false })` in vite.config.ts — prevents Clerk UI breaking in prod builds
- Do NOT use `setAuthTokenGetter` in web app — cookie-based auth only
- Do NOT use persist middleware for chat sessions

## Layout updates
- Layout NAV_ITEMS Home href changed from `/` to `/home`
- `useUser()` from Clerk shows real name + avatar image in sidebar
- `useClerk().signOut({ redirectUrl: basePath || "/" })` for sign-out button in settings dialog
