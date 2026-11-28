# Phase 2 architecture

## Runtime topology

```mermaid
flowchart LR
  UI[Next.js App Router] -->|HTTP JSON /api/v1| API[FastAPI application]
  API --> GH[GitHub REST API]
  API --> SVC[Profile and issue services]
  SVC --> SK[Skill extraction]
  SVC --> NLP[Sentence Transformers / TF-IDF]
  SVC --> RANK[Weighted recommender and explanations]
  API --> DB[(SQLAlchemy database)]
  DB --> P[Developer profile records]
  DB --> F[Recommendation feedback]
```

The frontend and backend are separate processes. The browser calls only the public backend base URL; GitHub credentials remain inside the backend process.

## Backend modules

| Module | Responsibility |
|---|---|
| `app/main.py` | FastAPI app, CORS, API v1 route registration and request validation |
| `app/core/config.py` | Environment-backed settings, CORS origins, ranking weights |
| `app/core/database.py` | SQLAlchemy engine, session dependency and initial persistence models |
| `app/services/github_service.py` | HTTPX GitHub client, pagination, retries, rate-limit handling and response cache |
| `app/services/profile_analyzer.py` | Public profile/repository aggregation and bounded commit sampling |
| `app/services/skill_extractor.py` | Skill evidence, confidence and observation dates |
| `app/services/issue_analyzer.py` | Issue normalization, PR exclusion, assignment and freshness state |
| `app/services/difficulty_classifier.py` | Explainable Beginner/Intermediate/Advanced heuristics |
| `app/ml/embeddings.py` | Lazy Sentence Transformer model and TF-IDF fallback |
| `app/services/recommendation_engine.py` | Weighted compatibility scores, duplicate similarity, eligibility and deterministic ranking |
| `app/services/explanation_engine.py` | Evidence-grounded explanation payloads |

## Request flows

### Developer profile
1. The frontend posts the GitHub username and selected preferences.
2. The backend retrieves the public profile and owned repositories.
3. For a bounded set of non-fork, non-archived repositories it retrieves languages, README content and a first-page sample of public commits authored by that username.
4. Skill extraction records the signal source, strength, confidence and last observed timestamp. User-confirmed skill edits are persisted.
5. The profile payload is stored in SQLAlchemy and returned without the raw repository list.

### Issue recommendations
1. The backend searches GitHub for open issues using the top detected skill terms.
2. Pull requests are excluded using the `pull_request` indicator in GitHub issue search results.
3. Issue and repository metadata are normalized. Assigned issues are excluded from recommendations; old open issues receive a potentially-stale warning, not a definitive stale/unavailable label.
4. The scorer computes six normalized signals, combines them using configurable weights, applies separate freshness/description and feedback adjustments, then sorts deterministically.
5. Explanations cite the developer skill evidence and issue title/body/labels/status fields collected by the service.

## Initial score model

| Signal | Weight |
|---|---:|
| Skill compatibility | 30% |
| Semantic relevance | 25% |
| Technology compatibility | 15% |
| Experience compatibility proxy | 10% |
| Difficulty preference | 10% |
| Interest compatibility | 10% |

Weights can be overridden through `MATCH_WEIGHTS_JSON`; configured values are normalized to sum to 1. The experience compatibility value is currently an evidence-breadth proxy based on the number of extracted skills, not a validated proficiency or contribution-success model. Freshness, description quality and feedback adjustments are returned separately from the six raw signal scores.

Sentence Transformers loads lazily from `EMBEDDING_MODEL`. When embeddings are disabled or the optional model is unavailable, the service calculates TF-IDF cosine similarity.

## Persistence and Phase 3 boundary

The current SQLAlchemy persistence contract has:
- `developer_profiles`: one JSON profile snapshot per GitHub username, with an updated timestamp.
- `recommendation_feedback`: append-only per-user, per-issue feedback events.

This supports the initial application flow. Before production rollout, add Alembic migrations, PostgreSQL deployment, explicit profile and issue cache expiry, issue snapshot persistence, ownership/authentication for per-user data, retention rules and observability. The feedback events are transparent heuristic adjustments; no trained learning-to-rank model is implemented.

## Security and data limitations

- `GITHUB_TOKEN` is read only by the backend and is never returned in API responses.
- Public REST data excludes private repositories and private contribution activity.
- The commit count is a bounded sample over the configured repository scan, not a complete GitHub contribution total/calendar.
- Public repository presence, stars or commit counts are not interpreted as direct measures of proficiency.
- An unassigned issue is only observed as unassigned at retrieval time; its availability must be confirmed with maintainers.
- Recommendation scores express relative relevance under the chosen heuristics, not the probability of completing or merging a contribution.
