"""Normalize GitHub issues, classify availability and flag freshness risks."""
from datetime import datetime, timezone
from app.core.config import settings
from app.services.difficulty_classifier import classify_difficulty

def _parse_date(value):
    if not value:
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except (ValueError, AttributeError):
        return None

def analyze_issue(item: dict, language: str | None = None):
    if item.get("pull_request"): return None
    labels=[x.get("name","") for x in item.get("labels",[])]
    assignees=[x.get("login","") for x in item.get("assignees",[])]
    created=_parse_date(item.get("created_at")); updated=_parse_date(item.get("updated_at"))
    if created is None or updated is None: return None
    age=(datetime.now(timezone.utc)-updated).days
    warnings=[]
    if assignees: availability="assigned"; warnings.append("GitHub currently lists an assignee.")
    elif age>=settings.issue_stale_days:
        availability="potentially_stale"; warnings.append("No update within configured threshold; confirm with maintainers.")
    else: availability="unassigned_observed"
    body=item.get("body") or ""
    if not body.strip(): warnings.append("Issue description is empty.")
    difficulty,confidence,reasons=classify_difficulty(item.get("title",""),body,labels)
    repo_api=item.get("repository_url","")
    repo=repo_api.removeprefix("https://api.github.com/repos/")
    return {"issue_id":str(item.get("id",item.get("node_id"))),"number":item["number"],
      "title":item.get("title",""),"body":body,"repository":repo,
      "repository_url":repo_api.replace("api.github.com/repos/","github.com/"),
      "issue_url":item.get("html_url",""),"language":language,"labels":labels,"assignees":assignees,
      "state":item.get("state","open"),"comments":item.get("comments",0),
      "created_at":created.isoformat(),"updated_at":updated.isoformat(),"pull_request":False,
      "difficulty":difficulty,"difficulty_confidence":confidence,"availability":availability,
      "warnings":warnings,"_difficulty_reasons":reasons,"_age_days":age}
