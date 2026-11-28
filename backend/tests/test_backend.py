import asyncio
from datetime import datetime, timezone, timedelta

import httpx
import pytest
from fastapi.testclient import TestClient

from app.main import (
    app, analyze_issue, classify_difficulty, score_issue, semantic_similarity,
    GitHubService, GITHUB_RESPONSE_CACHE, ProfileAnalyzeRequest, SkillsUpdateRequest, update_profile_skills, rank_issues, annotate_similar_issues,
)
from app.core.config import settings, Settings
from app.core.database import SessionLocal, DeveloperProfileRecord, init_db

def make_issue(**overrides):
    now = datetime.now(timezone.utc)
    data = {
        "id": 987654321, "number": 42, "title": "Improve Python parser",
        "body": "The parser should handle nested expressions.",
        "repository_url": "https://api.github.com/repos/example/project",
        "html_url": "https://github.com/example/project/issues/42",
        "state": "open", "labels": [{"name": "bug"}], "assignees": [],
        "comments": 3, "created_at": now.isoformat(), "updated_at": now.isoformat(),
    }
    data.update(overrides)
    return data

def test_health_endpoint():
    with TestClient(app) as client:
        assert client.get("/health").json()["status"] == "ok"

def test_profile_username_validation():
    with pytest.raises(Exception):
        ProfileAnalyzeRequest(username="invalid username")

def test_pull_requests_are_excluded():
    assert analyze_issue(make_issue(pull_request={"url":"https://api.github.com/repos/x/y/pulls/1"})) is None

def test_assignment_is_detected_but_not_guaranteed_available():
    issue = analyze_issue(make_issue(assignees=[{"login":"maintainer"}]))
    assert issue["availability"] == "assigned"
    assert "assignee" in issue["warnings"][0].lower()

def test_old_open_issue_is_flagged_potentially_stale():
    old = (datetime.now(timezone.utc) - timedelta(days=settings.issue_stale_days + 10)).isoformat()
    issue = analyze_issue(make_issue(updated_at=old))
    assert issue["state"] == "open"
    assert issue["availability"] == "potentially_stale"

def test_difficulty_uses_repository_labels():
    assert classify_difficulty("Docs","Fix wording",["good first issue"])[0] == "beginner"

def test_empty_description_has_low_confidence():
    difficulty, confidence, _ = classify_difficulty("Unclear task","",[])
    assert difficulty == "intermediate"
    assert confidence < .5

def test_similarity_tfidf_fallback(monkeypatch):
    monkeypatch.setattr(settings, "enable_embeddings", False)
    assert semantic_similarity("python data processing", "python data processing") > .99
    assert semantic_similarity("", "anything") == 0

def test_weighted_score_is_reproducible_and_exposes_breakdown(monkeypatch):
    monkeypatch.setattr(settings, "enable_embeddings", False)
    profile = {"skills":[{"name":"python"}], "preferred_languages":["Python"], "interests":["parsing"]}
    issue = analyze_issue(make_issue()) | {"language":"Python"}
    first = score_issue(profile, issue)
    second = score_issue(profile, issue)
    assert first == second
    assert set(first["score_breakdown"]) == {
        "skill_compatibility","semantic_relevance","technology_compatibility",
        "experience_compatibility","difficulty_preference","interest_compatibility"
    }

@pytest.mark.asyncio
async def test_github_service_uses_mocked_api_response():
    def handler(request):
        assert request.url.path == "/users/backend-test-user"
        return httpx.Response(200, json={"login":"backend-test-user"})
    client = GitHubService(transport=httpx.MockTransport(handler))
    try:
        result = await client.get("/users/backend-test-user")
        assert result["login"] == "backend-test-user"
    finally:
        await client.close()

@pytest.mark.asyncio
async def test_github_response_cache_avoids_duplicate_request():
    calls = {"count":0}
    def handler(request):
        calls["count"] += 1
        return httpx.Response(200, json={"login":"cache-test-user"})
    client = GitHubService(transport=httpx.MockTransport(handler))
    try:
        await client.get("/users/cache-test-user")
        await client.get("/users/cache-test-user")
        assert calls["count"] == 1
    finally:
        await client.close()


from app.services.skill_extractor import extract_skills

def test_skill_extraction_tracks_evidence_and_date():
    repos = [{
        "name": "python-api",
        "description": "FastAPI and Python service",
        "_readme": "Uses pandas and PostgreSQL",
        "_languages": {"Python": 1200},
        "updated_at": "2026-10-01T10:00:00Z",
    }]
    skills = extract_skills(repos, ["Kubernetes"])
    by_name = {skill["name"]: skill for skill in skills}
    assert "python" in by_name
    assert "fastapi" in by_name
    assert "kubernetes" in by_name
    assert "repository_language" in by_name["python"]["evidence_source"]
    assert by_name["python"]["last_observed"] is not None

def test_duplicate_issue_detector_marks_similar_descriptions():
    items = [
        {"title":"Fix Python parser handling nested expressions", "body":"The parser fails for nested expression input and raises an exception."},
        {"title":"Python parser crashes on nested expressions", "body":"The parser fails for nested expression input and raises an exception."},
    ]
    result = annotate_similar_issues(items, threshold=.50)
    assert result[0].get("similar_issues")
    assert any("duplicate" in warning.lower() for warning in result[0]["warnings"])

def test_ranker_excludes_assigned_and_resolved_feedback(monkeypatch):
    monkeypatch.setattr(settings, "enable_embeddings", False)
    profile = {"skills":[{"name":"python","confidence":.9}], "preferred_languages":["Python"]}
    open_issue = analyze_issue(make_issue(id=1001, number=1))
    assigned_issue = analyze_issue(make_issue(id=1002, number=2, assignees=[{"login":"octo"}]))
    completed_issue = analyze_issue(make_issue(id=1003, number=3))
    ranked = rank_issues(profile, [assigned_issue, completed_issue, open_issue],
                         {"1003":{"feedback":"completed"}}, limit=10)
    assert [item["issue_id"] for item in ranked] == ["1001"]

def test_negative_feedback_changes_reproducible_score(monkeypatch):
    monkeypatch.setattr(settings, "enable_embeddings", False)
    profile = {"skills":[{"name":"python"}], "preferred_languages":["Python"]}
    issue = analyze_issue(make_issue())
    base = rank_issues(profile, [issue])[0]["relevance_score"]
    negative = rank_issues(profile, [issue], {issue["issue_id"]:{"feedback":"not_relevant"}})[0]["relevance_score"]
    assert negative < base

def test_swagger_and_required_api_routes_are_registered():
    with TestClient(app) as client:
        assert client.get("/docs").status_code == 200
        schema = client.get("/openapi.json").json()
        required = [
            "/api/v1/profile/analyze",
            "/api/v1/profile/{username}",
            "/api/v1/profile/{username}/skills",
            "/api/v1/issues/discover",
            "/api/v1/recommendations/{username}",
            "/api/v1/recommendations/feedback",
            "/api/v1/issues/refresh",
            "/api/v1/analytics/{username}",
        ]
        for path in required:
            assert path in schema["paths"]


def test_blank_weight_override_uses_documented_defaults():
    configured = Settings(match_weights_json="")
    weights = configured.match_weights
    assert round(sum(weights.values()), 6) == 1.0
    assert weights["skill_compatibility"] == .30


def test_user_skill_edits_persist_after_session_reload():
    init_db()
    username = "skill-edit-regression"
    with SessionLocal() as db:
        db.merge(DeveloperProfileRecord(username=username, payload={"skills":[{"name":"python"}]}))
        db.commit()
        update_profile_skills(username, SkillsUpdateRequest(skills=["python", "fastapi"]), db)
        db.expire_all()
        saved = db.get(DeveloperProfileRecord, username)
        assert [skill["name"] for skill in saved.payload["skills"]] == ["python", "fastapi"]
