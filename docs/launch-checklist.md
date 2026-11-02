# Launch checklist

Run on the deployed preview URL before every release.

## From the spec
- [ ] Re-check ChatGPT Projects steps and screenshots against the live app.
- [ ] Full 162-setup behavior run passes the bar.
- [ ] iPhone Safari + Android Chrome walkthrough.
- [ ] Reduced motion + screen reader check.
- [ ] Usage counts arrive and contain no personal text.

## Also
- [ ] Confirm ChatGPT Free's project-instruction character limit. If it is under 1,500, lower `MAX_CHARS`.
- [ ] Replace `public/howto/*.png` with real screenshots from the live app.
- [ ] Re-check every "Platform facts" bullet in the spec.
- [ ] Check that GoatCounter shows only the whitelisted event paths.
- [ ] Human test: Noah + 3-5 friends on real phones, mix of ChatGPT Free and paid.
