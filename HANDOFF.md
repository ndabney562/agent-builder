# Handoff: Agent.Builder

- **Goal:** Plan, then build, a website where beginners hatch a creature that becomes their personal ChatGPT helper. See `PROJECT.md` and the spec.
- **Done:**
  - 2026-11-02: design brainstormed and approved in chat (Claude app). Spec at `docs/superpowers/specs/2026-11-02-agent-builder-design.md`, approved by Noah 2026-11-02. Export target is ChatGPT Projects, because personal accounts can't create custom GPTs and those retire 2026-12-11.
  - 2026-11-02: local git repo created and spec committed on `main`. Implementation plan written to `docs/superpowers/plans/2026-11-02-agent-builder-v1.md` on branch `feat/v1-build`: 13 tasks. It picks Cloudflare Pages for hosting (GitHub Pages needs a paid plan for private repos) and GoatCounter for analytics.
  - 2026-11-02: private repo `ndabney562/agent-builder` created by Noah; `main` and `feat/v1-build` pushed. Noah chose **subagent-driven** execution.
  - 2026-11-02: Task 1 done. Vite + React + TS scaffold, Vitest and Playwright (iphone/webkit, android/chromium) set up. `npm run test:all` added.
  - 2026-11-02: Task 2 done. Core types, constants, `newSetup()` and `cleanText()` (braces to parentheses, emoji-safe cuts).
  - 2026-11-02: Task 3 done. Template data (6 jobs, personality, common) + `assemble()`. All 162 setups × 2 bodies within 1,500 chars (longest normal 943; worst case 1,496 after dropping answers). Review fix: user's never-do and the job safety rules now sit under separate headings (`Never do these:` / `Always follow these rules:`); never-do capped at 5 lines.
  - 2026-11-02: Task 4 done. Reducer with never-backward stages, zod-validated localStorage save/load (corrupt/old/unknown-job data starts fresh), `SetupProvider`/`useSetup`.
  - 2026-11-02: Task 5 done. Counts-only GoatCounter `track()` with a strict event whitelist (no free text can reach it); `initAnalytics()` only loads with `VITE_GOATCOUNTER_CODE`.
  - 2026-11-02: Task 6 done. Placeholder layered SVG creature (blob/robot × 5 stages), traits as CSS vars, live text description, error-boundary fallback, `renderPng`. Review fix: eye-scale now inline so the PNG export matches the preview.
  - 2026-11-02: Task 7 done. Flow shell (progress, Back, tips, stage-up pop, live creature description) and steps 1–5. Phone back button walks down steps and never leaves the site mid-flow, including after a reload. Steps 6–11 are temporary placeholders.
- **In progress:** Build session, Tasks 1–10 then Task 12 Step 1. Skipping Task 11 (Codex) and Task 13 (art).
- **Next step (exact):** [Assigned: Claude Code, `claude` CLI] on `feat/v1-build`, run plan Task 8 (steps 6–9: personality, look, about you, meet it) with subagent-driven development.
- **Blockers:** Task 13 (final art) waits on ChatGPT concept sheets and Noah's pick.
- **Last test result:** `npm run test:all` pass after Task 7 (Vitest 484/484, Playwright 10/10, `tsc -b` clean).
- **Last commit hash:** `a6c886d` (Task 7).
- **Model + timestamp:** Claude Opus 5.5, 2026-11-02 EST.
