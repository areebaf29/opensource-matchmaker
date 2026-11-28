"""Public GitHub developer profile and evidence-backed skill extraction."""
import asyncio
import re
from datetime import datetime, timezone
from app.core.config import settings
from app.services.github_service import GitHubAPIError, GitHubService

SKILL_TERMS = ["python","javascript","typescript","java","c++","go","rust","sql","react","next.js","node.js",
 "fastapi","flask","django","express","pandas","numpy","scikit-learn","tensorflow","pytorch","docker",
 "kubernetes","postgresql","mysql","mongodb","redis","aws","azure","gcp","git","github actions",
 "machine learning","data science","tailwind","vue","angular","spring boot"]
def _parse_date(value):
    if not value: return None
    try: return datetime.fromisoformat(value.replace("Z","+00:00"))
    except (ValueError, AttributeError): return None

async def build_profile(username: str, declared: list[str] | None = None):
    gh = GitHubService()
    try:
        raw = await gh.profile(username)
        repos = await gh.repos(username)
        selected = [r for r in repos if not r.get("fork") and not r.get("archived")][:settings.profile_repository_limit]
        sem = asyncio.Semaphore(6)
        async def enrich(repo):
            full = repo["full_name"]
            async with sem:
                try:
                    langs, readme = await asyncio.gather(gh.repo_languages(full), gh.readme(full))
                except GitHubAPIError: langs, readme = {}, ""
                commits = await gh.commit_samples(full, username)
            repo["_languages"], repo["_readme"] = langs, readme
            repo["_commit_sample_count"] = len(commits) if isinstance(commits,list) else 0
            return repo
        enriched = await asyncio.gather(*(enrich(r) for r in selected))
    finally: await gh.close()
    interests: set[str] = set()
    for repo in enriched:
        interests.update(repo.get("topics") or [])
    from app.services.skill_extractor import extract_skills
    skills = extract_skills(enriched, declared)
    commit_sample=sum(r.get("_commit_sample_count",0) for r in enriched)
    return {"username":raw["login"],"name":raw.get("name"),"avatar_url":raw.get("avatar_url"),
      "bio":raw.get("bio"),"public_repos":raw.get("public_repos",0),"followers":raw.get("followers",0),
      "following":raw.get("following",0),"html_url":raw["html_url"],"skills":skills,
      "repositories_analyzed":len(enriched),"repositories":[{k:v for k,v in r.items() if not k.startswith("_")} for r in enriched],
      "interests":sorted(interests),"contribution_patterns":{"public_commit_sample_count":commit_sample,
       "sample_scope":"First page only for up to the configured repository limit; not a complete contribution count."},
      "data_limitations":["Private repositories and private activity are not included.",
       "Repository presence and metadata are evidence signals, not proof of proficiency.",
       "Public commit samples are bounded and are not a complete contribution calendar."]}
