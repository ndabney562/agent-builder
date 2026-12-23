# Launch checks, 2026-11-04

Automated and web-source parts of `docs/launch-checklist.md`. Phone walkthrough, real screenshots, GoatCounter dashboard and friend test stay with Noah.

## 1. Playwright against the live site
Run: `BASE_URL=https://agent-builder.drapery-21-land.workers.dev npx playwright test e2e/full-flow.spec.ts e2e/a11y.spec.ts`

- Result: 6/6 pass (full flow, axe on all 11 steps, reduced motion; iPhone/WebKit and Android/Chromium).
- First run failed: GoatCounter answered 429 (rate limit) to counts sent at test-click speed. Fix: the e2e helpers now answer the count endpoint locally, so test runs never add to the real counts, and the full-flow spec checks every counted path is a whitelisted event with no personal text.
- People click far slower than the tests, so real visitors should not hit the 429. Not verified on a phone.

## 2. Platform facts (spec, "Platform facts this rests on")
Firecrawl was out of credits, and help.openai.com blocks direct fetches, so these come from web searches that quote the OpenAI Help Center.

1. **Custom GPTs:** still true. Help Center: personal accounts (Free, Go, Plus, Pro) can't create or publish new GPTs; standard retirement 2026-12-11, plugins replace them.
2. **Projects on every plan:** true. Free gets 5 files and 5 collaborators per project. Project instructions apply only inside the project and override global custom instructions. "Unlimited per account" was not confirmed or contradicted.
3. **Training:** true. Free, Plus and Pro content may be used for training unless "Improve the model for everyone" is off (Settings → Data controls).
4. **Plugins skipped for v1:** still reasonable. A September 2026 note says plugins connect on every plan, but OpenAI doesn't list which plugins Free users get. Revisit for v2.

**Free project-instruction limit:** not confirmed from OpenAI. Third-party sources (incl. an August 2026 report) say 8,000 characters for project instructions, with no plan difference. Nothing says it is under 1,500, so `MAX_CHARS` stays 1,500. The 1,500 cap still matters: Free and Go **custom instructions** (the app's "Looks different?" backup path) are capped at 1,500.

## 3. ChatGPT Projects how-to steps in the app (Step 10)
Compared with the Help Center's "Projects in ChatGPT" and "ChatGPT Custom Instructions".

1. **Create the project:** matches. Help: "New project in the sidebar", then name, icon and color. App doesn't say "in the sidebar" or mention the icon. Minor.
2. **Paste the instructions:** wording is vaguer than the Help Center. Help: open the ••• (more options) menu → Project settings → instructions. App: "Open the project's settings, tap Instructions". Suggest naming the ••• menu.
3. **"Looks different?" backup path: out of date for phones.** App says Settings → Personalization → Custom instructions. That is the web/desktop path, and it needs "Enable customization" switched on. On iOS and Android the Help Center path goes through Settings → Customize ChatGPT.
4. **Step 11:** "Open the project, start a new chat" matches.

Noah approved fixes 2 and 3 on 2026-11-04; both are in Step 10 now.

## Sources
- https://help.openai.com/en/articles/10169521-projects-in-chatgpt
- https://help.openai.com/en/articles/8554397-creating-and-editing-gpts
- https://help.openai.com/en/articles/8096356-chatgpt-custom-instructions
- https://help.openai.com/en/articles/5722486-how-openai-uses-your-data
- https://virtualizationreview.com/articles/2026/09/28/openai-to-retire-custom-gpts-replace-them-with-plugins.aspx
- https://mixed-news.com/en/chatgpt-multiple-accounts-plugins-all-plans/
- https://x.com/csswizardry/status/2086093470867845287
- https://elephas.app/resources/chatgpt-projects-limits-files-size-and-how-many-projects
