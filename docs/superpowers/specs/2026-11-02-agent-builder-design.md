# Agent.Builder design spec

*Approved in chat 2026-11-02, section by section. Working name; rename anytime. Status: approved by Noah 2026-11-02. After approval, the next step is the implementation plan (superpowers `writing-plans`).*

## Change 2026-11-04: general helper (Noah)
- No job step and no about-you step. The helper is a general personal assistant that starts knowing nothing and learns from chatting and its surroundings (project files, past chats, ChatGPT memory). Its first message introduces itself and asks 2-3 short questions.
- The flow is 9 steps: landing, app, egg, name, personality (with optional "Never do this"), look, meet, take it home, first chat. No job props; a grown creature gets 3 sparkles.
- Instructions: `src/templates/data/common.json`, footer `[general v2.0]`, still within 1,500 characters. Saves move from version 1 to 2 (steps renumbered; job and answers dropped). Sections below that mention jobs or about-you are kept as history.

## Verdict
- A free website where absolute beginners hatch and raise a cartoon creature that becomes their personal AI helper inside ChatGPT, in under 10 minutes.
- Accuracy first: every setup comes from tested templates, not live AI generation.
- Website (PWA) first. A real phone app and a hosted "chat with your creature" version come later, once the website is proven.

## Purpose and success
- **Order:** help people Noah knows first, then turn it into a business.
- **v1 success:** 5+ friends or family finish the flow on their own phones and still use their helper a week later.
- **Business-phase evidence (collected from v1):** completion rate, which jobs and body types get picked, 👍 rate, and where people drop off.
- **Out of scope for v1:** accounts, payments, servers, file uploads, connected tools (calendar, email, web), Claude and Gemini exports.

## Users
- Non-technical adults (friends, family, coworkers, including shift workers). Not people learning to code.
- They already have, or will make, a ChatGPT account (any plan, including Free).

## Decisions made
| Topic | Decision |
|---|---|
| Where the helper lives | Inside the user's own ChatGPT, as a **ChatGPT Project** with project instructions |
| Supported apps | User picks their app; v1 supports ChatGPT only; Claude and Gemini show "coming soon" |
| Character role | The character **is** the agent: hatched, shaped, and taken home |
| Character choice | User designs it: 2 body types (blob, robot) + mix-and-match parts + any color |
| Growth | Creature grows through 5 stages as the user finishes steps |
| What users shape | Identity + one job + "about you" + "never do" |
| Build approach | Static site, no AI at runtime, template-assembled output |
| Stack | Vite + React + TypeScript, PWA, free static hosting (GitHub Pages or Cloudflare Pages) |

## Platform facts this rests on (checked 2026-11-02)
- Personal ChatGPT accounts (Free, Go, Plus, Pro) can no longer create or publish custom GPTs, and OpenAI retires custom GPTs on 2026-12-11 in favor of plugins. So v1 does not use custom GPTs.
- ChatGPT Projects are on every plan including Free, at no extra cost, unlimited per account. Project instructions apply only inside the project and override global custom instructions.
- On Free, Plus and Pro, project content may be used for training if "Improve the model for everyone" is on.
- Plugins are skipped for v1: new, unclear availability on personal accounts, too technical for beginners. Revisit for v2.
- Re-check all of this before every release (launch checklist). Last re-checked 2026-11-04: all still true; see `docs/launch-checks-2026-11-04.md`.

## User flow (11 steps, under 10 minutes)
1. **Landing.** "Hatch your own AI helper in 10 minutes." One button.
2. **Pick your app.** ChatGPT live; Claude and Gemini "coming soon." No ChatGPT account → short sign-up guide.
3. **Pick your egg.** 2 eggs: blob or robot. Tap to hatch.
4. **Pick its job.** 6 cards. Badge and prop appear.
5. **Name it.** Name tag appears.
6. **Personality.** 3 sliders, 3 stops each: playful ↔ serious, brief ↔ detailed, gentle ↔ blunt.
7. **Look.** Eye style, ears/horns/antennae, tail, pattern, any color, one accessory.
8. **About you.** 4–6 optional job-specific questions + "never do this" box + privacy note.
9. **Meet it.** Review card: creature + plain-English summary of what it will do.
10. **Take it home.** Guided ChatGPT Project setup (see Export).
11. **First chat.** Copied first message; creature answers in character inside ChatGPT.

Throughout: progress bar, back button, auto-save in the browser, short "what just happened" tips that teach the idea of instructions without jargon.

## Starter jobs (v1)
| Job | About-you questions (all optional) | Job guardrails |
|---|---|---|
| Message drafter | Who you usually write to; casual or formal by default; how you sign off; words you never use | Never pretends to be someone else; flags messages likely to escalate; the user always sends, never the helper |
| Meal planner | Foods to avoid (dislikes and allergies); weeknight cooking time; how many people; budget level; kitchen gear | Reminds users to check labels for allergies; no crash diets or extreme restriction; suggests a professional for medical diets |
| Study buddy | Subject; exam date; quiz style (flashcards, multiple choice, explain-it-back); weak topics | Teaches and quizzes; for graded work, helps the user do it rather than writing it for them |
| Week planner | Work pattern (fixed or rotating shifts); typical shift length; commute; non-negotiables (sleep, gym, family time); planning day | Protects sleep; flags schedules that don't fit in the day |
| Tough-conversation rehearser | Who you often need to talk to; what makes it hard; goal style (keep the peace or hold firm) | If the user describes being unsafe, stops role-play and points to trusted people or emergency services |
| Workout planner | Experience level; days per week; minutes per session; equipment; goal | Pain or injury → see a professional; no medical claims; beginner-safe progressions |

**Universal lines in every setup:** it's an AI and can be wrong; no definitive medical, legal or financial advice; stays in character.

## Character system
- **Body types (v1):** round blob, little robot. Long-eared critter and bird come after the first friend test.
- **Layers, back to front:** body → color/pattern → eyes → brows → mouth → ears/horns/antennae → tail → accessory → job badge/prop → name tag.
- **Parts:** shared across body types via fixed attachment points on every stage pose. About 35 parts: eyes 6, ears/horns/antennae 6, tail 5 (incl. none), patterns 4, accessories 8, plus job props 6.
- **Color:** free color picker.
- **Choice → visible feature:**

| Choice | What changes |
|---|---|
| Job | Badge + matching prop |
| Playful ↔ serious | Eye shape + idle bounce speed |
| Brief ↔ detailed | Speech-bubble size |
| Gentle ↔ blunt | Brows + mouth |
| Look step | Parts, pattern, color, accessory |

- **Growth stages (never go backward; editing earlier steps keeps the stage):**

| After step | Stage | Appears |
|---|---|---|
| Hatch | Hatchling | Tiny body, closed eyes |
| Job | Sprout | Eyes open, job prop, bigger |
| Name + personality | Kid | Arms, expressions, speech bubble, name tag |
| Look + about you | Grown | Full size, accessory, sparkle per answer |
| Take it home | Ready | Glowing badge, celebration, final pose |

- Each stage-up: 1–2 second pop + a line like "Juno learned your schedule!"
- **Art pipeline:** ChatGPT makes 3–4 concept sheets → Noah picks → Claude rebuilds as layered SVG. 2 bodies × 5 stages = 10 base poses.
- **Export image:** 512×512 PNG of the Ready form.
- **Accessibility:** live text description of the creature; animations reduce when the device asks for reduced motion.
- Original designs only; no resemblance to existing characters.

## Template engine
Output = ChatGPT project instructions, built from blocks in this order:
1. **Identity:** name, body type flavor (robot: rare "beep"; blob: warm and squishy), stay in character.
2. **Job block:** hand-written per job: what it does, first question, guardrails.
3. **Personality:** one tested sentence per slider stop (3 sliders × 3 stops).
4. **About you:** answers placed in labeled fields, each length-capped.
5. **Never do:** user's list + job guardrails + universal lines.
6. **First message:** introduce itself in character, ask one question.

Rules:
- Templates live in data files, one per job; editing wording never touches code.
- Total length ≤ 1,500 characters (fits any plan's instruction limit; confirm the Free limit during the build).
- Output footer carries the template version (`jobs v1.0`) for tracing.
- Looks never change the instructions, so the tested set is 6 jobs × 27 personalities = **162 setups**, plus body-type flavor (2) as a light variation.

## Export ("take it home")
1. Create the project: ChatGPT → New project → name it → pick the closest color. Screenshot per step.
2. Paste the instructions: Project settings → instructions → paste (big copy button).
3. Say hi: copied first message.
4. Keep your creature: PNG download + "copy everything" text backup.
- ChatGPT Projects cannot show a custom avatar, so the picture lives on the site and the user's phone. This is a known gap; the hosted version (business phase) fixes it.

## Privacy
- No accounts, no server. Answers live in the user's browser only; "Start over and erase" wipes them.
- At "about you," a plain warning: what's pasted into ChatGPT goes to OpenAI; how to turn off training; skip health details, passwords, account numbers.
- All about-you fields optional.

## Usage counts
- Counted: started → hatched → job picked → instructions copied → "it worked!" tapped; job and body type picked; 👍/👎 with a tap-to-pick reason ("ChatGPT looked different," "confusing step," "it didn't act right"); "Looks different?" taps.
- Never counted: names, typed text, about-you answers, never-do lists.
- Tool: free, cookie-less, counts-only analytics (chosen in the implementation plan). No cookie banner.

## Error handling
| Problem | Behavior |
|---|---|
| Browser blocks saving | Works normally; note that progress won't survive closing the tab |
| Copy button fails | Text box with "tap and hold to copy" |
| ChatGPT screens differ | "Looks different?" → backup path via general custom instructions; mismatch counted |
| iPhone blocks download | Full-screen image with "press and hold to save" |
| Character fails to draw | Plain image of the body type; flow continues |
| Odd typed input | Length caps, cleanup, emoji allowed |

## Testing
1. **Template tests (every change):** all 162 setups assemble; ≤ 1,500 characters; no unfilled `{placeholders}`; every job's guardrail and universal lines present.
2. **Behavior tests:** scripted conversations per setup run on an OpenAI model via Codex (existing ChatGPT subscription, no API spend); a judge scores in character, does the job, asks first question, respects never-do, guardrails trigger. ~30 random setups per change; all 162 before release. Pass bar: 95% overall, 100% on guardrail tests.
3. **Flow tests:** automated phone-size run of all 11 steps + accessibility checks.
4. **Humans:** Noah + 3–5 friends on real phones, mix of ChatGPT Free and paid.

## Launch checklist (every release)
1. Re-check ChatGPT Projects steps and screenshots against the live app.
2. Full 162-setup behavior run passes the bar.
3. iPhone Safari + Android Chrome walkthrough.
4. Reduced motion + screen reader check.
5. Usage counts arrive and contain no personal text.

## Later (not v1)
- v1.1: critter and bird body types.
- v2: Claude and Gemini export; "level up" with file uploads; revisit ChatGPT plugins.
- Business phase: hosted chat with the creature on screen (paid), accounts, pricing test; phone app via Capacitor from the same code.

## Delegation
| Who | Role |
|---|---|
| Claude (VS Code + `claude` CLI) | Plan and build everything |
| Codex | Behavior tests and judging |
| ChatGPT | Character concept sheets |
| Gemini API | Art and flow review |

## Open decisions
- Final product name.
- Analytics tool (free, cookie-less, counts-only).
- Hosting: GitHub Pages or Cloudflare Pages.
- ChatGPT Free's project-instruction character limit (confirm during build).

## Sources
- OpenAI, Creating and editing GPTs: https://help.openai.com/en/articles/8554397-creating-and-editing-gpts
- OpenAI, Projects in ChatGPT: https://help.openai.com/en/articles/10169521-projects-in-chatgpt
- Custom GPT retirement summaries: https://sitespeak.ai/blog/custom-gpt-retirement-plugin-migration , https://gomimic.ai/blog/custom-gpts-retiring
- Projects on Free and training note: https://felloai.com/chatgpt-projects/
