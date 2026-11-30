# Camelingo

Kids' textbook-to-quiz app. A grown-up photographs a textbook page, picks task types, AI writes a quiz, and a child plays it in kid mode (or a class plays it as a team game). Mascot: Kitsi, a camera-eyed chameleon.

React + TypeScript + Vite. Supabase and the Claude API come later; screens are built against mock data with the same shapes (`src/domain/types.ts`).

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static build in dist/
```

## Where things are

| Path | What |
|---|---|
| `src/styles/tokens.css` | Design tokens (colours, radius, motion) from the approved mockups |
| `src/components/ui.tsx`, `ui.css` | Design-system components (buttons, option tiles, sheets, ...) |
| `src/components/Mascot.tsx` | Kitsi poses (placeholders for poses without art yet), team mascots |
| `src/domain/types.ts` | Data model shared by the screens and, later, Supabase |
| `src/i18n/en.ts` | All user-facing text, ready for translation |
| `src/pages/DesignSystem.tsx` | Living component sheet (route `#/design`) |
| `src/pages/kid/` | Kid mode: who's playing, round intro, quiz, crown, round complete, parent gate (route `#/play`) |
| `src/quiz/` | Round logic (retry, stars), task views, sounds and read-aloud |
| `src/data/store.ts` | Mock data access (localStorage); Supabase replaces it later |
| `src/pages/create/` | Grown-up create flow: snap/upload, pages, build the quiz, generating, review, edit, hand-over (route `#/create`) |
| `src/pages/grown/` | Grown-up app: shell (tab bar / sidebar), Home, Library, Set detail, Results + report a wrong task, Progress, Weekly report, Me + children (routes `#/`, `#/library`, `#/sets/:id`, `#/results/:id`, `#/progress`, `#/me`) |
| `src/pages/welcome/` | Sign-in (mock magic link / Apple / Google), first-run setup: role, children, PIN, phone-lock guide (route `#/welcome`) |
| `src/pages/system/` | No connection, something went wrong (grown-up and kid versions), 404, camera blocked |
| `src/data/progress.ts` | Derived numbers for results, progress and the weekly report |
| `src/data/quizApi.ts` | Calls the quiz AI functions; preview mode (sample quiz) when Supabase isn't configured |
| `supabase/functions/` | Edge Functions `analyze-pages` and `generate-quiz`; the Claude prompts, schemas and answer checks are in `_shared/quizAi.ts` |
| `scripts/try-pages.ts` | Try quiz generation on real photos from the command line |

## Quiz AI

Generation runs on the server so the Claude API key never reaches the browser. Two steps: `analyze-pages` reads the photos once (vision) and returns the page text, subject, grade and warnings; `generate-quiz` writes tasks from that text only, so a new task mix doesn't re-read the photos. Every task then passes answer checks (one correct option, blank in the sentence, answer in the word bank, source quote really on the page); failures are dropped and counted.

Try it on real pages without the app:

```bash
ANTHROPIC_API_KEY=... npx tsx scripts/try-pages.ts page1.jpg page2.jpg
CLAUDE_MODEL=claude-haiku-5-5 ANTHROPIC_API_KEY=... npx tsx scripts/try-pages.ts page1.jpg   # compare a cheaper model
```

Results are saved to `try-output/` (git-ignored).

Connect the app (once a Supabase project exists):

```bash
supabase functions deploy analyze-pages generate-quiz
supabase secrets set ANTHROPIC_API_KEY=... CLAUDE_MODEL=claude-opus-5-5
# .env.local for the web app
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key>
```

Before launch the functions must check a signed-in user and the 30 pages/month limit (marked TODO).

## Build phases

0. Design system ✓
1. Kid quiz loop ✓ (quiz shell, 4 task types, feedback, round flow, flower crown, parent gate)
2. Create flow ✓ (snap, upload, pages, task picker, generating, review, edit, hand-over)
3. Grown-up app ✓ (home, library, set detail, results, report a wrong task, progress, weekly report, children)
4. Onboarding, settings, system states ✓ (auth is mocked until Supabase is connected; "Preview: skip to the demo account" on the sign-in screen)
