# OpenSource Matchmaker

A front-end prototype that helps a developer find open-source issues worth their time. You enter a GitHub username, set your skills and preferred difficulty, and the app shows a ranked list of open issues, each with a relevance score, score breakdown, and observed assignment/freshness status.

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

## Phase 2: live GitHub integration

The `phase-2/backend-foundation` branch adds a FastAPI backend and connects the core onboarding → discover → recommendation-detail flow to live GitHub data.

- Onboarding calls the backend to analyze a public GitHub profile and selected public repositories.
- Discover requests live open-issue recommendations from GitHub and displays server-calculated scores and warnings.
- Recommendation details use the current backend result set and record interest/skip feedback.
- User-edited skills and profile preferences are persisted by the backend.

### Honest limits

- The **landing-page feature preview** remains illustrative and uses fixture content. It is labelled as a demo; it is not a live recommendation.
- Dashboard, Analytics, Saved and Settings pages still contain prototype/fixture-driven elements and are not fully backed by the new API yet.
- The profile analyzer uses public repository languages, names, descriptions, topics and available README content, plus a bounded sample of public authored commits. It does not infer expertise from stars or repository count.
- GitHub's basic public REST API does not expose a complete public contribution calendar. The API reports this limitation and does not synthesize contribution history.
- Relevance scores are configurable heuristic rankings, not probabilities of completing or merging an issue. Difficulty is heuristic and marked with confidence.
- An unassigned issue is shown as unassigned observed, not guaranteed available. Old open issues can be marked potentially stale based on their last update.
- Feedback adjusts the affected issue's ranking and stores the signal. There is no trained learning-to-rank model yet.

## Tech stack

Frontend: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Recharts, lucide-react. Backend: Python 3.11+, FastAPI, Pydantic, SQLAlchemy, HTTPX, scikit-learn, NumPy and Pandas. Sentence Transformers is an optional ML extra.

## Run it

Needs Node.js 18 or newer.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

For the backend, follow [backend/README.md](backend/README.md). Copy `.env.local.example` to `.env.local` for the Next.js API base URL; configure any GitHub token only in `backend/.env`. The backend defaults to TF-IDF semantic matching; transformer embeddings are an optional install via `backend/requirements-ml.txt`.

Checked with `npm ci`, `tsc --noEmit` and `next build` on Node 22. The build succeeds and prerenders all pages.

## Project layout

```
app/          Next.js pages (core onboarding/discover flow now uses the API)
components/   layout, issue cards, charts, UI pieces
lib/          types, API client, helpers and demo fixture data
backend/      FastAPI service, GitHub integration, ranking engine and tests

docs/         screenshot
```
