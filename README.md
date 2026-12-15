<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/banners/agent-builder-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/banners/agent-builder-light.svg">
  <img alt="Agent Builder" src="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/banners/agent-builder-dark.svg" width="100%">
</picture>

<br/>

<p><a href="https://agent-builder.drapery-21-land.workers.dev"><b>Try It Free</b></a> · <a href="#what-this-is">What This Is</a> · <a href="#how-it-works">How It Works</a> · <a href="#for-developers">For Developers</a> · <a href="https://github.com/ndabney562">← Noah Dabney</a></p>

</div>

## What This Is

**Agent Builder** is a free website where anyone—even with zero tech experience—can hatch and customize their own friendly AI helper.

- **Fun 9-step journey:** Pick an egg, name your creature, choose its personality, and watch it come to life.
- **Ready for ChatGPT:** Automatically creates clear instructions you can paste straight into ChatGPT Projects.
- **Private & instant:** Runs completely in your browser with no account required.

## Meet the Creatures

<div align="center">
  <img src="docs/screenshots/agent-builder-creatures.jpg" width="560" alt="Agent Builder 5-stage hatching creature evolution">
</div>

## How It Works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/diagrams/agent-builder-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/diagrams/agent-builder-light.svg">
  <img alt="How Agent Builder works" src="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/diagrams/agent-builder-dark.svg" width="100%">
</picture>


<a id="for-developers"></a>
<details>
<summary><b>For Developers — Technical Architecture, Setup &amp; Tests</b></summary>

<br/>

<p align="left">
  <img src="art-concepts/favorite-B-sticker.png" width="120" alt="Agent Builder sticker-style creature concept" />
  <img src="public/icons/icon-192.png" width="96" alt="Agent Builder PWA icon" />
  <img src="public/howto/create-project.png" width="160" alt="How to create a ChatGPT Project" />
  <img src="public/howto/paste-instructions.png" width="160" alt="How to paste helper instructions" />
</p>

## Overview

Agent Builder guides first-time users through a 9-step hatching journey—choosing an egg, naming their creature, picking its personality and look, and exporting a deterministic, template-assembled instruction set ready to paste into ChatGPT Projects.

## Architecture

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

</details>

## Connected Projects

- **HiveMind (Phone App)** — Ask Apple, Claude & ChatGPT from one iPhone screen · [**Try it**](https://ndabney562.github.io/hivemind-app/) · [About](https://github.com/ndabney562/hivemind-app)
- **Auto AI Gen** — AI coding assistant that writes and checks code safely · [About](https://github.com/ndabney562/auto-ai-gen)

<br/>

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/dividers/rule-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/dividers/rule-light.svg">
  <img alt="" src="https://raw.githubusercontent.com/ndabney562/ndabney562/main/assets/dividers/rule-dark.svg" width="100%">
</picture>

<sub><a href="https://github.com/ndabney562">Noah Dabney (@ndabney562)</a> · Brooklyn, NY</sub>

</div>
