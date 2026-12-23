# Agent.Builder

Free website where absolute beginners hatch and raise a cartoon creature that becomes their personal AI helper inside ChatGPT. Working name. Full design: `docs/superpowers/specs/2026-11-02-agent-builder-design.md`.

- **Repo URL:** https://github.com/ndabney562/agent-builder (private)
- **Branch:** `main` (default; v1 merged 2026-11-02). New work on feature branches.
- **Live site:** https://agent-builder.drapery-21-land.workers.dev (since 2026-11-04; earlier addresses `hatchahelper` and `eugeneicks` are retired) (Cloudflare Worker, built from `main` on every push: `npm run build`, build variables `VITE_GOATCOUNTER_CODE`, `NODE_VERSION=22`).
- **Hosting account:** Cloudflare account `33c477162fffc3ea380d5de5adff2eac`, used only for Agent.Builder (Hide My Email address labelled "Agent.Builder site"), created 2026-11-04. Never shared with other projects. Retired: account `1ed8e6d5…` (also holds `eugeneicks-leaderboard`) and `62e4847e…` (owns the `hatchahelper` name; login lost).
- **Analytics:** GoatCounter, site code `noah` (noah.goatcounter.com), counts only.
- **Test command:** `npm run test:all`. Against the live site: `BASE_URL=https://agent-builder.drapery-21-land.workers.dev npx playwright test e2e/full-flow.spec.ts e2e/a11y.spec.ts`
- **Stack:** Vite + React + TypeScript, PWA, free static hosting. No server in v1.
- **Browser support:** Baseline Widely Available; allow Newly Available and Limited Availability features when progressive enhancement or a lightweight Safari/iOS fallback is included (see skill `modern-web-guidance`).

## Scope verdict
- Help people Noah knows first, then a business.
- Accuracy is the product: template-assembled output, every personality × body tested, 100% on rule tests.
- Export target is ChatGPT Projects. Custom GPTs can't be created on personal accounts and retire 2026-12-11.

## Workflow
- Plan in VS Code with Claude Code: spec (approved 2026-11-02) → implementation plan.
- Build in the `claude` CLI, task by task, tests first.
- Delegation: Claude builds; Codex runs behavior tests; ChatGPT makes concept art; Gemini API reviews art and flow.

## Milestones
The 13 tasks of `docs/superpowers/plans/2026-11-02-agent-builder-v1.md`; tick each as it merges.
- [x] Private GitHub repo created and pushed (Noah)
- [x] Task 1: project scaffold and test commands
- [x] Task 2: core types, constants, input cleanup
- [x] Task 3: template data and instruction assembler (162 setups)
- [x] Task 4: state, stage rules, saving
- [x] Task 5: counts-only analytics
- [x] Task 6: the creature (placeholder SVG)
- [x] Task 7: flow shell and steps 1-5
- [x] Task 8: steps 6-9
- [x] Task 9: take it home and first chat (steps 10-11)
- [x] Task 10: PWA, phone tests, accessibility
- [ ] Task 11: behavior-test harness (Codex) — skipped for v1
- [x] Task 12: hosting and launch checklist — done 2026-11-04 (`docs/launch-checklist.md`; live at https://agent-builder.drapery-21-land.workers.dev). Android Chrome walkthrough and screen reader pass skipped with Noah's OK (no Android phone; automated axe and emulated Android runs pass).
- [x] Welcome-back screen: a new visit with saved progress asks Continue or Start over (2026-11-04)
- [ ] Task 13: final art — sticker style merged 2026-11-04 (PR #15); left: Gemini art and flow review (plan Step 4)
- [x] Smoother flow: creature grows between stages, parts fade in, steps slide in (2026-11-04)
- [x] Growing journey: growth path instead of a step counter, steps glide in under the creature (2026-11-04)
- [x] General helper: no job or about-you steps; the helper learns about the user by chatting (9 steps, 2026-11-04)
- [x] Design audit polish (`docs/audit-2026-11-04.md`) batches 1-3 (2026-11-04)

## Ideas (after v1)
- **The creature's two homes.** It treats the user's phone as its physical home and lives in a virtual landscape as its digital home. Each time the user upgrades it (each stage-up), the landscape grows with it. Needs its own design pass: what the landscape shows at each of the 5 stages, and where it sits on the 360 px screen.
