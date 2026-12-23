# Launch checklist

Run on the deployed preview URL before every release. Automated part: `BASE_URL=<site> npx playwright test e2e/full-flow.spec.ts e2e/a11y.spec.ts`.

## From the spec
- [x] Re-check ChatGPT Projects steps and screenshots against the live app (iPhone ChatGPT app, 2026-11-04; Android not checked).
- [ ] Full 162-setup behavior run passes the bar.
- [x] iPhone Safari walkthrough (Noah, 2026-11-04: all good).
- [ ] Android Chrome walkthrough. Skipped 2026-11-04: Noah has no Android phone. Only the automated Playwright Android run (Chromium emulating a phone) covers it. Do it if a friend has one. Noah OK'd launching without it (2026-11-04).
- [x] Reduced motion check (Playwright on the live site, 2026-11-04).
- [ ] Screen reader check (axe passes on all 11 steps live; a real VoiceOver/TalkBack pass is still to do; Noah OK'd launching without it, 2026-11-04).
- [x] Usage counts arrive and contain no personal text (Noah checked the dashboard, 2026-11-04).

## Also
- [x] Confirm ChatGPT Free's project-instruction character limit. If it is under 1,500, lower `MAX_CHARS`. (2026-11-04: no OpenAI figure found; third-party sources say 8,000. Check the counter in the app. iPhone app shows no counter. Noah pasted the instructions into a Free project on a computer: "it looks good", so `MAX_CHARS` stays 1,500.)
- [x] Replace `public/howto/*.png` with real screenshots from the live app (iPhone, 2026-11-04).
- [x] Re-check every "Platform facts" bullet in the spec (2026-11-04, see `docs/launch-checks-2026-11-04.md`).
- [x] Check that GoatCounter shows only the whitelisted event paths (Noah, 2026-11-04).
- [x] Human test: Noah + 3-5 friends on real phones, mix of ChatGPT Free and paid (Noah reported it went well, 2026-11-04).
