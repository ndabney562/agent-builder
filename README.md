<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/families/web-apps-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/families/web-apps-light.svg">
  <img alt="Agent Builder" src="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/families/web-apps-dark.svg" width="100%">
</picture>

<h1>Agent Builder</h1>

<p><b>Interactive web app where beginners hatch and raise a custom AI creature for ChatGPT, Claude, or Gemini</b></p>

<p><a href="https://agent-builder.drapery-21-land.workers.dev"><b>Open App</b></a> · <code>Cloudflare Workers · TypeScript · Web App</code></p>

<p><a href="#connected-projects">Connected Projects</a> · <a href="https://github.com/ndabney562">← Noah Dabney</a></p>

</div>

<br/>

**Live site:** [https://agent-builder.drapery-21-land.workers.dev](https://agent-builder.drapery-21-land.workers.dev)

![Stack](https://img.shields.io/badge/Stack-Vite%20%C2%B7%20React%2019%20%C2%B7%20TypeScript-2563EB?style=flat-square&labelColor=0F172A)
![Hosting](https://img.shields.io/badge/Hosting-Cloudflare%20Workers%20(PWA)-2563EB?style=flat-square&labelColor=0F172A)
![Tests](https://img.shields.io/badge/Tests-Vitest%20%C2%B7%20Playwright%20%C2%B7%20Axe-2563EB?style=flat-square&labelColor=0F172A)
![Analytics](https://img.shields.io/badge/Analytics-GoatCounter%20(Counts%20Only)-2563EB?style=flat-square&labelColor=0F172A)

<p align="left">
  <img src="art-concepts/favorite-B-sticker.png" width="120" alt="Agent Builder sticker-style creature concept" />
  <img src="public/icons/icon-192.png" width="96" alt="Agent Builder PWA icon" />
  <img src="public/howto/create-project.png" width="160" alt="How to create a ChatGPT Project" />
  <img src="public/howto/paste-instructions.png" width="160" alt="How to paste helper instructions" />
</p>

## Overview

Agent Builder guides first-time users through a 9-step hatching journey—choosing an egg, naming their creature, picking its personality and look, and exporting a deterministic, template-assembled instruction set ready to paste into ChatGPT Projects.

## Architecture

```mermaid
flowchart LR
  Flow["9-Step Flow (Step01Landing..Step09FirstChat)"] --> State["SetupContext (Reducer + Local Persistence)"]
  State --> Creature["Creature Renderer (Parts, Poses, PNG Export)"]
  State --> Assembler["Template Assembler (162 Personality x Body Setups)"]
  Assembler --> Export["ChatGPT Project Instructions + First Chat"]
```

- `src/flow/`: 9-step onboarding flow (`Step01Landing`–`Step09FirstChat`), `ProgressBar`, `StageUp`, `WelcomeBack`, and step-history navigation.
- `src/character/`: Composable SVG `Creature`, error boundary, pose/color helpers, and `exportPng.ts`.
- `src/templates/`: Zod-validated `common.json` and `personality.json` instruction data assembled deterministically (`assemble.ts`).
- `e2e/` & `tests/`: Vitest unit/build checks plus Playwright end-to-end, resilience, export, and `@axe-core/playwright` accessibility suites.

## Commands

```bash
npm run dev       # Start local Vite dev server
npm run build     # Type-check and build production bundle
npm run test:all  # Run unit, build, Playwright e2e, and tsc checks
```

<br/>

## Connected Projects

| Project | Relationship | Links |
|---|---|---|
| **AI Setup Guide** | Beginner guide to setting up personal AI | [Live](https://your-ai-set-up-guide.pages.dev/) · [Repository](https://github.com/ndabney562/ai-setup-guide) |
| **Dr. TestTube** | Interactive chemistry tutor on Cloudflare Workers | [Live](https://dr-testtube.eugeneicks.workers.dev) · [Repository](https://github.com/ndabney562/dr-testtube) |
| **HiveMind (Phone App)** | Phone-first AI prompt router PWA | [Live](https://ndabney562.github.io/hivemind-app/) · [Repository](https://github.com/ndabney562/hivemind-app) |

<br/>

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/dividers/rule-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/dividers/rule-light.svg">
  <img alt="" src="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/dividers/rule-dark.svg" width="100%">
</picture>

<sub>Part of <a href="https://github.com/ndabney562">Noah Dabney (@ndabney562)</a> · Editorial Engineering Studio</sub>

</div>
