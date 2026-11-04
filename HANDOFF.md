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
  - 2026-11-02: Task 8 done. Steps 6–9: personality sliders, look pickers + color, optional about-you + never-do with privacy note, review card with plain-English summary and a "didn't fit" list.
  - 2026-11-02: Task 9 done. Steps 10–11: copy instructions/first message (with tap-and-hold fallback), 512×512 picture download (iPhone: press-and-hold overlay), copy-everything backup, "Looks different?" path, feedback, start over and erase. How-to images are placeholders.
  - 2026-11-02: Task 10 done. Installable app (vite-plugin-pwa: manifest, service worker, 192/512 icons, new favicon). Full 11-step phone flow per project with a 360 px no-sideways-scroll check on every step, axe checks on every step (fixed: stage-up pop faded its text below contrast), reduced-motion check, and resilience tests (saving blocked, corrupt save, broken creature via dev-only `?breakCreature=1`). `npm run test:build` runs the production build check.
  - 2026-11-02: final whole-branch review done; its 3 Important findings fixed (`2150518`): the downloaded picture is now always the Ready form (stage unchanged), step 5 shows the name tag and step 6 the face while you choose, and counts sent before GoatCounter loads now wait and go out once it does. Report: `.superpowers/sdd/2026-11-02-agent-builder-v1/final-fix-report.md` (local only).
  - 2026-11-02: Task 12 Step 2 done. Live at https://agent-builder.hatchahelper.workers.dev, a Cloudflare Worker in an account used only for Agent.Builder, auto-built from `main`. GoatCounter site code `noah`. Checked live: site, manifest, service worker and icons load; the build has the GoatCounter code; the dev-only `breakCreature` hook is stripped.
  - 2026-11-02: pre-friend-test fixes (`7fff9ae`): Tab/Shift+Tab stay inside the erase and picture dialogs; square 180 px iPhone home-screen icon (no black corners); maskable 512 px icon for Android.
  - 2026-11-04: launch checks, automated part (branch `feat/launch-checks`). Playwright full-flow, a11y and reduced-motion pass on the live site (`BASE_URL` override added). Fixed: tests now answer GoatCounter's count endpoint locally (live runs hit its 429 rate limit and would have added fake counts) and check counted paths are whitelisted. Platform facts all still true. Free project-instruction limit: no OpenAI figure; third-party sources say 8,000, so `MAX_CHARS` stays 1,500. How-to review found the "Looks different?" path is web-only (phones use Settings → Customize ChatGPT) and Step 10 could name the ••• menu. Details: `docs/launch-checks-2026-11-04.md`.
  - 2026-11-04: PR #1 merged into `main` (`2b45818`), branch deleted. Also fixed Cloudflare branch builds: they run `wrangler preview`, which needs `wrangler.jsonc` with a `previews` block (now in the repo: name `agent-builder`, assets `./dist`, single-page fallback). Live site re-tested after the `main` deploy: Playwright 6/6.
  - 2026-11-04: Step 10 how-to wording fixed (Noah approved): the paste step names the ••• menu → Project settings; "Looks different?" gives the phone path (Settings → Customize ChatGPT) and the computer path (Settings → Personalization → Enable customization). Merged in PR #3 (`5b0adb7`), branch deleted.
  - 2026-11-04: Noah deleted the old test copy of the Worker in the second Cloudflare account and set GoatCounter's site domain to `agent-builder.hatchahelper.workers.dev` (Custom domain left empty).
  - 2026-11-04: Noah's iPhone run in the ChatGPT app: project made, instructions pasted, first chat answered in character. Real how-to screenshots now in `public/howto/` (cropped 720×480; the say-hi shot is the typed message, not the reply, which showed Noah's name). Step 10 copy matched to the iPhone app: menu item is "Edit instructions" (computer: Project settings); color is "if it offers one". No character counter in the iPhone Instructions box. Noah checked the GoatCounter dashboard (only whitelisted paths) and reports the friend test went well. Merged in PR #6 (`a8c7c6a`), branch deleted.
  - 2026-11-04: Noah walked through the live site in iPhone Safari: all good. Android Chrome walkthrough skipped: Noah has no Android phone (the emulated Playwright Android run passes).
- **In progress:** none.
- **Next step (exact):** [Assigned: Noah] (1) Android Chrome walkthrough if a friend has an Android phone (skipped for now); (2) optional VoiceOver pass; (3) on a Free ChatGPT account on a computer, paste the longest instructions and see if any limit appears. Then Task 12 can be ticked.
- **Blockers:** Task 13 (final art) waits on ChatGPT concept sheets and Noah's pick.
- **Last test result:** 2026-11-04 `npm run test:all` pass (Vitest 551/551, build check 2/2, Playwright 26 passed + 2 project-skipped, tsc clean); live-site Playwright 6/6.
- **Last commit hash:** `b9ed4cf` (merge of PR #8).
- **Model + timestamp:** Claude Opus 5.5, 2026-11-04 13:00 EST.

<!-- hivemind:auto -->
- **Last test result:** `Tests: \`npm run test:all\` pass (Vitest 551/551, build 2/2, Playwright 26 + 2 skipped, tsc clean).` → result unknown (2026-11-04T11:47:54-0500)
- **Last commit hash:** beca00f
- **Model + timestamp:** claude / 2026-11-04T12:43:37-0500
<!-- /hivemind:auto -->
