# Agent.Builder

Free website where absolute beginners hatch and raise a cartoon creature that becomes their personal AI helper inside ChatGPT. Working name. Full design: `docs/superpowers/specs/2026-11-02-agent-builder-design.md`.

- **Repo URL:** none yet (create a private GitHub repo when the build starts).
- **Branch:** none yet.
- **Test command:** none yet (set in the implementation plan: template tests, behavior tests, flow tests).
- **Stack:** Vite + React + TypeScript, PWA, free static hosting. No server in v1.

## Scope verdict
- Help people Noah knows first, then a business.
- Accuracy is the product: template-assembled output, 162 tested setups, 100% on guardrail tests.
- Export target is ChatGPT Projects. Custom GPTs can't be created on personal accounts and retire 2026-12-11.

## Workflow
- Plan in VS Code with Claude Code: spec (approved 2026-11-02) → implementation plan.
- Build in the `claude` CLI, task by task, tests first.
- Delegation: Claude builds; Codex runs behavior tests; ChatGPT makes concept art; Gemini API reviews art and flow.
