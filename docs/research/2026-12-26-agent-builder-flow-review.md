# Agent.Builder Flow Review — Baseline Reconciliation (2026-12-27)

*Drained from `gemini-doc-1PGWHjg7` (`GQ-2026-12-26-03`) against `Apps/Agent.Builder/HANDOFF.md`.*

## Nov 4 Baseline Issues vs. Current `main`
1. **Oversized empty preview box shrinking creature:** **FIXED** in Batch 2 (`PR #18` / `feat/polish-batch2`): `.creature-camera` zooms small stages and preview uses `min(280px, 74vw)` with cropped `frame` viewBox `0 96 512 404`.
2. **Vertical layout jump from growth banners:** **FIXED** in Batch 1 (`PR #18` / `feat/polish-batch1`): growth message floats over `.creature-frame` with zero layout shift (verified by e2e).
3. **Long customization scroll wall on Step 7:** **FIXED** in Batch 2: Look step uses tabs (Eyes, Head, Tail, Pattern, Accessory, Color) with mini `Creature` picture choices.
4. **Questionnaire feel on opening / job / optional screens:** **FIXED** in `feat/general-helper` (`PR #20`): job step and about-you step removed; landing shows egg + `"Hatch my helper"` + `"Free · about 10 minutes · lives in ChatGPT"`; flow reduced to 9 steps.
5. **Export clarity & return-visit persistence:** **FIXED** in `feat/welcome-back` + Batch 3 (`PR #21`, `PR #22`): `"Welcome back!"` screen + one-task-at-a-time take-home step with cropped screenshots.

**Remaining open items (from `HANDOFF.md`):** Noah live-site walkthrough + optional Gemini art review (Task 13).
