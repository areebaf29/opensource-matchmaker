from __future__ import annotations
import asyncio, base64, copy, re, time
from datetime import datetime, timezone
from functools import lru_cache
from typing import Literal
import httpx
import numpy as np
from fastapi import FastAPI, APIRouter, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from app.core.config import settings
from app.core.database import init_db, get_db, DeveloperProfileRecord, FeedbackRecord
from app.services.github_service import GitHubService, GitHubAPIError, GITHUB_RESPONSE_CACHE, enrich_issues_with_languages
from app.services.profile_analyzer import build_profile, SKILL_TERMS
from app.services.difficulty_classifier import classify_difficulty
from app.services.issue_analyzer import analyze_issue
from app.ml.embeddings import semantic_similarity
from app.services.recommendation_engine import score_issue, annotate_similar_issues, rank_issues
from app.services.explanation_engine import explain

app = FastAPI(title="OpenSource Matchmaker API", version="1.0.0",
 description="GitHub-backed, explainable issue relevance ranking. Scores are not merge probabilities.")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origin_list, allow_credentials=True,
 allow_methods=["*"], allow_headers=["*"])
router = APIRouter()

@app.on_event("startup")
def startup(): init_db()

@app.get("/health")
def health(): return {"status":"ok", "service":"opensource-matchmaker-api"}

class ProfileAnalyzeRequest(BaseModel):
    username: str = Field(min_length=1, max_length=39, pattern=r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$")
    self_declared_skills: list[str] = []
    preferred_difficulty: Literal["beginner","intermediate","advanced"] | None = None
    preferred_languages: list[str] = []
    interests: list[str] = Field(default_factory=list)

class SkillsUpdateRequest(BaseModel):
    skills: list[str] = Field(default_factory=list, max_length=200)

class FeedbackRequest(BaseModel):
    username: str
    issue_id: str
    feedback: Literal["relevant","not_relevant","too_difficult","too_easy","already_solved","interested","skipped","attempted","completed"]

class RefreshRequest(BaseModel):
    repositories: list[str] = Field(default_factory=list)
    max_issues: int = Field(default=100, ge=1, le=500)

def serialize_profile(payload: dict):
    return {k:v for k,v in payload.items() if k!="repositories"}

@router.post("/profile/analyze")
async def profile_analyze(payload: ProfileAnalyzeRequest,db: Session=Depends(get_db)):
    try: data=await build_profile(payload.username,payload.self_declared_skills)
    except GitHubAPIError as exc:
        status = 404 if "not found" in str(exc).lower() else 502
        raise HTTPException(status,detail=str(exc))
    data.update({"preferred_difficulty":payload.preferred_difficulty,
      "preferred_languages":payload.preferred_languages,"interests":sorted(set(data["interests"]+payload.interests))})
    record=db.get(DeveloperProfileRecord,payload.username)
    if record is None: record=DeveloperProfileRecord(username=payload.username,payload=data)
    else: record.payload=data
    db.add(record); db.commit()
    return serialize_profile(data)

@router.get("/profile/{username}")
async def profile_get(username: str,db: Session=Depends(get_db)):
    record=db.get(DeveloperProfileRecord,username)
    if record: return serialize_profile(record.payload)
    try: return serialize_profile(await build_profile(username))
    except GitHubAPIError as exc: raise HTTPException(404,detail=str(exc))

@router.get("/profile/{username}/skills")
async def profile_skills(username: str,db: Session=Depends(get_db)):
    result=await profile_get(username,db)
    return {"username":username,"skills":result.get("skills",[])}


@router.put("/profile/{username}/skills")
def update_profile_skills(username: str, payload: SkillsUpdateRequest, db: Session = Depends(get_db)):
    record = db.get(DeveloperProfileRecord, username)
    if record is None:
        raise HTTPException(404, detail="Analyze the developer profile before editing skills.")
    existing = {s["name"].lower(): s for s in record.payload.get("skills", [])}
    edited = []
    now = datetime.now(timezone.utc).isoformat()
    for raw_name in payload.skills:
        name = raw_name.strip().lower()
        if not name:
            continue
        skill = dict(existing.get(name, {}))
        skill.update({"name": name, "evidence_source": "user_edited",
                      "evidence_strength": 0.8, "confidence": 1.0,
                      "last_observed": skill.get("last_observed") or now})
        edited.append(skill)
    updated_payload = dict(record.payload or {})
    updated_payload["skills"] = edited
    record.payload = updated_payload
    db.add(record)
    db.commit()
    return {"username": username, "skills": edited}

@router.get("/issues/discover")
async def issues_discover(q: str=Query("is:issue is:open",max_length=200),page: int=Query(1,ge=1),per_page: int=Query(30,ge=1,le=100)):
    # Force issue-only, open-state semantics. Search results may include PRs; they are removed after retrieval.
    query=" ".join([q,"is:issue","is:open"])
    gh=GitHubService()
    try:
        data=await gh.get("/search/issues",{"q":query,"sort":"updated","order":"desc","page":page,"per_page":per_page})
        raw_items = await enrich_issues_with_languages(gh, data.get("items", []))
        items=[x for x in (analyze_issue(i, i.get("_repository_language")) for i in raw_items) if x]
        items = annotate_similar_issues(items)
        return {"items":items,"total":data.get("total_count",0),"page":page,"per_page":per_page}
    except GitHubAPIError as exc: raise HTTPException(502,detail=str(exc))
    finally: await gh.close()

@router.get("/recommendations/{username}")
async def recommendations(username: str,limit: int=Query(20,ge=1,le=100),db: Session=Depends(get_db)):
    record=db.get(DeveloperProfileRecord,username)
    if record is None: raise HTTPException(404,detail="Analyze the developer profile first using POST /profile/analyze.")
    gh=GitHubService()
    try:
        skill_terms = [s.get("name", "") for s in record.payload.get("skills", [])[:5] if s.get("name")]
        query = "is:issue is:open no:assignee"
        if skill_terms:
            query += " " + " OR ".join(f'"{term}"' for term in skill_terms)
        data=await gh.get("/search/issues",{"q":query,"sort":"updated","order":"desc","per_page":100})
        raw_items = await enrich_issues_with_languages(gh, data.get("items", []))
        issues=[x for x in (analyze_issue(i, i.get("_repository_language")) for i in raw_items) if x]
    except GitHubAPIError as exc: raise HTTPException(502,detail=str(exc))
    finally: await gh.close()
    issues = annotate_similar_issues(issues)
    feedback_rows = (
        db.query(FeedbackRecord)
        .filter(FeedbackRecord.username == username)
        .order_by(FeedbackRecord.id.desc())
        .all()
    )
    feedback_by_issue = {}
    for feedback_row in feedback_rows:
        feedback_by_issue.setdefault(
            feedback_row.issue_id, {"feedback": feedback_row.feedback}
        )
    ranked = rank_issues(record.payload, issues, feedback_by_issue, limit)
    for item in ranked:
        latest_feedback = feedback_by_issue.get(item["issue_id"], {})
        item["feedback_status"] = latest_feedback.get("feedback")
        item["explanation"] = explain(record.payload, item, item)
    return {"username":username,"items":ranked[:limit],"count":min(len(ranked),limit),
      "scoring_note":"Configurable heuristic relevance; not a completion or merge probability."}

@router.get("/recommendations/{username}/{issue_id}/explanation")
async def recommendation_explanation(username: str,issue_id: str,db: Session=Depends(get_db)):
    result=await recommendations(username,100,db)
    match=next((i for i in result["items"] if i["issue_id"]==issue_id),None)
    if match is None: raise HTTPException(404,detail="Issue is not in the current recommendation set.")
    return match["explanation"]

@router.post("/recommendations/feedback")
def recommendations_feedback(payload: FeedbackRequest,db: Session=Depends(get_db)):
    row=FeedbackRecord(username=payload.username,issue_id=payload.issue_id,feedback=payload.feedback)
    db.add(row); db.commit()
    return {"accepted":True,"effect":"Feedback influences subsequent ranking for this issue; completed/already-solved issues are suppressed."}

@router.post("/issues/refresh")
async def issues_refresh(payload: RefreshRequest):
    gh=GitHubService(); found=[]
    try:
        for full in payload.repositories:
            if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+",full):
                raise HTTPException(422,detail=f"Invalid repository full name: {full}")
            remain=payload.max_issues-len(found)
            if remain<=0: break
            data=await gh.pages(f"/repos/{full}/issues",{"state":"open"},max_pages=max(1,(remain+99)//100))
            try: language=(await gh.get(f"/repos/{full}")).get("language")
            except GitHubAPIError: language=None
            found.extend(x for x in (analyze_issue(i, language) for i in data) if x)
        return {"refreshed":len(found[:payload.max_issues]),"items":found[:payload.max_issues]}
    except GitHubAPIError as exc: raise HTTPException(502,detail=str(exc))
    finally: await gh.close()

@router.get("/analytics/{username}")
async def analytics(username: str,db: Session=Depends(get_db)):
    record=db.get(DeveloperProfileRecord,username)
    if record is None: raise HTTPException(404,detail="Profile not analyzed.")
    p=record.payload; skills=p.get("skills",[])
    return {"username":username,"repositories_analyzed":p.get("repositories_analyzed",0),
      "skill_count":len(skills),"languages":[s["name"] for s in skills if "repository_language" in s["evidence_source"]],
      "contribution_patterns":p.get("contribution_patterns",{}),"data_limitations":p.get("data_limitations",[])}

app.include_router(router,prefix="/api/v1")
