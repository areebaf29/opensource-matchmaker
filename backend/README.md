# OpenSource Matchmaker — Backend

FastAPI backend lives beside (and does not replace) the existing Next.js App Router frontend. This branch adds a separate backend service and connects the existing onboarding, Discover and recommendation-detail screens without redesigning their visual system.

## Start locally

```powershell
cd backend
py -3.11 -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
# Optional transformer embeddings (large PyTorch install):
# pip install -r requirements-ml.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```

Swagger UI: http://localhost:8000/docs · OpenAPI JSON: http://localhost:8000/openapi.json · Health: http://localhost:8000/health

Use `NEXT_PUBLIC_MATCHMAKER_API_URL=http://localhost:8000/api/v1` in the Next.js `.env.local` file (this is a public base URL, not a secret). Do not expose `GITHUB_TOKEN` to the browser.

## Configuration

`GITHUB_TOKEN` (optional fine-grained token for better limits), `DATABASE_URL` (SQLite default; PostgreSQL supported), `CORS_ORIGINS`, `GITHUB_TIMEOUT_SECONDS`, `GITHUB_MAX_RETRIES`, `ISSUE_STALE_DAYS`, `PROFILE_REPOSITORY_LIMIT`, `ENABLE_EMBEDDINGS`, `EMBEDDING_MODEL`, and optional `MATCH_WEIGHTS_JSON` (JSON object with the six documented weight names; values normalized to sum to one).

## API

All endpoints use `/api/v1`: POST `/profile/analyze`; GET `/profile/{username}`; GET `/profile/{username}/skills`; GET `/issues/discover`; GET `/recommendations/{username}`; GET `/recommendations/{username}/{issue_id}/explanation`; POST `/recommendations/feedback`; POST `/issues/refresh`; GET `/analytics/{username}`.

Request/response examples and frontend mapping are in `../docs/API_CONTRACTS.md`.

Run tests from `backend/` with `python -m pytest -q` (the included `pytest.ini` fixes the package import path). The GitHub client supports `httpx.MockTransport` for deterministic integration tests. The initial profile scan is intentionally capped at 10 repositories by default to reduce unauthenticated rate-limit pressure; adjust `PROFILE_REPOSITORY_LIMIT` as needed.

## Scoring & data integrity

Initial normalized weights: skills 30%, semantic 25%, technology 15%, experience 10%, difficulty preference 10%, interest 10%. The breakdown shows raw signal scores; freshness/description and feedback adjustments are shown separately. TF-IDF cosine similarity is the default lightweight semantic signal. Sentence Transformers is optional: install `requirements-ml.txt` and set `ENABLE_EMBEDDINGS=true` to enable transformer embeddings. The optional ML dependency pulls in PyTorch and can be large. These are relevance heuristics, not merge/completion probabilities.

GitHub's public REST endpoints do not provide a complete contribution calendar. This implementation samples public authored commits from a bounded set of repositories and labels the sample scope; it does not fabricate a contribution graph. An unassigned issue is not treated as guaranteed available. Old issues get a potentially-stale warning only after checking current open state and update time. Feedback is persisted and changes subsequent ranking for that issue; no trained learning-to-rank model is claimed.

SQLite tables are initial persistence contracts. Before production, add Alembic migrations, PostgreSQL, profile cache invalidation, issue snapshot persistence and integration tests against a dedicated test account.
