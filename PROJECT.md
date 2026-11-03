# Agent.Builder

Free website where absolute beginners hatch and raise a cartoon creature that becomes their personal AI helper inside ChatGPT. Working name. Full design: `docs/superpowers/specs/2026-11-02-agent-builder-design.md`.

- **Repo URL:** https://github.com/ndabney562/agent-builder (private)
- **Branch:** `main` (default; v1 merged 2026-11-02). New work on feature branches.
- **Live site:** https://agent-builder.hatchahelper.workers.dev (Cloudflare Worker, built from `main` on every push: `npm run build`, build variables `VITE_GOATCOUNTER_CODE`, `NODE_VERSION=22`).
- **Hosting account:** a Cloudflare account used only for Agent.Builder (Hide My Email address labelled "Agent.Builder"). Never shared with other projects.
- **Analytics:** GoatCounter, site code `noah` (noah.goatcounter.com), counts only.
- **Test command:** `npm run test:all`
- **Stack:** Vite + React + TypeScript, PWA, free static hosting. No server in v1.

## Scope verdict
- Help people Noah knows first, then a business.
- Accuracy is the product: template-assembled output, 162 tested setups, 100% on guardrail tests.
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
- [ ] Task 12: hosting and launch checklist — Steps 1–2 done (`docs/launch-checklist.md`, live site); Steps 3–4 (launch checklist on the live site) to do
- [ ] Task 13: final art — skipped for v1

## Ideas (after v1)
- **The creature's two homes.** It treats the user's phone as its physical home and lives in a virtual landscape as its digital home. Each time the user upgrades it (each stage-up), the landscape grows with it. Needs its own design pass: what the landscape shows at each of the 5 stages, and where it sits on the 360 px screen.
