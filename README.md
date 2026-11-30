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

## Build phases

0. Design system ✓
1. Kid quiz loop ✓ (quiz shell, 4 task types, feedback, round flow, flower crown, parent gate)
2. Create flow (snap, task picker, generating)
3. Grown-up app (home, library, results)
4. Onboarding, settings, system states
