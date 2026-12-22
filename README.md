# OpenSource Matchmaker

A front-end prototype that helps a developer find open-source issues worth their time. You enter a GitHub username, set your skills and preferred difficulty, and the app shows a ranked list of issues, each with a match score, a score breakdown, an effort estimate and a status.

![Discover page: ranked issues with filters](docs/discover.png)

## What it answers

- Which issues fit my languages and difficulty level?
- Why is this one a good match, and what could slow me down?
- Where are my skill gaps, and how is my contribution history trending?

## What you can do in the app

| Page | What it shows |
|---|---|
| Landing | Enter a GitHub username to start |
| Onboarding | Set skills, availability and preferred difficulty |
| Discover | Filter by language, difficulty, category and minimum match score; sort by best match, difficulty or recency |
| Recommendation detail | The match score breakdown for one issue |
| Saved | Issues you bookmarked |
| Dashboard and Analytics | Language mix, contribution timeline and skill-gap insights |
| Settings | Profile and preference settings |

## Honest limits

- **All data is fixture data.** The issues, match scores, profile ("Astrid Lindgren", `viking-dev`) and charts come from `lib/mockData.ts`. The app does not call GitHub or any other API, and the username you type is not looked up. The match scores are not computed from real profiles.
- The `lib/mockData.ts` file is typed so a real API can replace it later (the comments call this Phase 2). That integration is not built.
- There is no backend, database or login. The "connected" state on the settings page is a static label.
- The visual style (charcoal and red hazard stripes) follows a design reference, which is not included in this repo.

## Tech stack

Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Recharts, lucide-react.

## Run it

Needs Node.js 18 or newer.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm test        # 11 unit tests for the helpers in lib/
```

Checked with `npm ci`, `tsc --noEmit` and `next build` on Node 22. The build succeeds and prerenders all pages.

## Project layout

```
app/          pages (landing, onboarding, discover, dashboard, analytics, saved, settings)
components/   layout, issue cards, charts, UI pieces
lib/          types, helpers and the fixture data
docs/         screenshot
```
