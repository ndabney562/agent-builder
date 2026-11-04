# Launch checklist

Run on the deployed preview URL before every release. Automated part: `BASE_URL=<site> npx playwright test e2e/full-flow.spec.ts e2e/a11y.spec.ts`.

## From the spec
- [ ] Re-check ChatGPT Projects steps and screenshots against the live app.
- [ ] Full 162-setup behavior run passes the bar.
- [ ] iPhone Safari + Android Chrome walkthrough.
- [x] Reduced motion check (Playwright on the live site, 2026-11-04).
- [ ] Screen reader check (axe passes on all 11 steps live; a real VoiceOver/TalkBack pass is still to do).
- [ ] Usage counts arrive and contain no personal text.

## Also
- [ ] Confirm ChatGPT Free's project-instruction character limit. If it is under 1,500, lower `MAX_CHARS`. (2026-11-04: no OpenAI figure found; third-party sources say 8,000. Check the counter in the app.)
- [ ] Replace `public/howto/*.png` with real screenshots from the live app.
- [x] Re-check every "Platform facts" bullet in the spec (2026-11-04, see `docs/launch-checks-2026-11-04.md`).
- [ ] Check that GoatCounter shows only the whitelisted event paths.
- [ ] Human test: Noah + 3-5 friends on real phones, mix of ChatGPT Free and paid.
