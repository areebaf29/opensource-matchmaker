# API contracts for the Phase 1 frontend

Backend base URL in local development: `http://localhost:8000/api/v1`. The client-side API wrapper reads the public URL from Next.js `.env.local` as `NEXT_PUBLIC_MATCHMAKER_API_URL=http://localhost:8000/api/v1`. This variable contains only the API origin/path. Never expose `GITHUB_TOKEN` through `NEXT_PUBLIC_*`.

## Profile analysis

`POST /profile/analyze`

```json
{
  "username": "octocat",
  "self_declared_skills": ["python", "fastapi"],
  "preferred_difficulty": "intermediate",
  "preferred_languages": ["Python"],
  "interests": ["developer tools"]
}
```

Response: username/name/avatar_url/bio/public_repos/followers/following/html_url, skills array (name, evidence_source, evidence_strength, confidence, last_observed), repositories_analyzed, interests, contribution_patterns and data_limitations.

## Recommendations

`GET /recommendations/{username}?limit=20`

Each `items[]` entry includes issue_id/number/title/body/repository/repository_url/issue_url/language/labels/assignees/state/comments/created_at/updated_at/difficulty/difficulty_confidence/availability/warnings/relevance_score/score_breakdown/adjustments/explanation. Score breakdown uses percentages for the six input signals. Availability is `assigned`, `potentially_stale`, or `unassigned_observed`; assigned and closed items are not ranked. Unassigned does not guarantee availability.

## Additional routes

- GET `/profile/{username}`
- GET `/profile/{username}/skills`
- PUT `/profile/{username}/skills` with `{"skills":["python","fastapi"]}` to replace the editable skill list
- GET `/issues/discover?q=is:issue%20is:open&page=1&per_page=30`
- GET `/recommendations/{username}/{issue_id}/explanation`
- POST `/recommendations/feedback`: `{"username":"octocat","issue_id":"12345","feedback":"interested"}`
- POST `/issues/refresh`: `{"repositories":["owner/repo"],"max_issues":100}`
- GET `/analytics/{username}`

Errors use FastAPI's `{"detail":"..."}` envelope: 422 validation, 404 missing profile/issue, 502 GitHub upstream errors. Interactive documentation is at `/docs`.
