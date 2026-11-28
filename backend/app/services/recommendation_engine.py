"""Weighted, configurable, reproducible hybrid issue ranking."""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from app.core.config import settings
from app.ml.embeddings import semantic_similarity

def overlap(terms: list[str], text: str):
    if not terms: return .5
    low=text.lower()
    return sum(t.lower() in low for t in terms)/len(terms)

def score_issue(profile: dict,issue: dict,feedback: dict | None = None):
    weights=settings.match_weights
    skills=[s["name"] for s in profile.get("skills",[])]
    interests=profile.get("interests",[])
    text=f"{issue.get('title','')} {issue.get('body','')} {' '.join(issue.get('labels',[]))}"
    raw={"skill_compatibility":overlap(skills,text),
      "semantic_relevance":semantic_similarity(" ".join(skills+interests),text),
      "technology_compatibility":overlap(profile.get("preferred_languages",[]) or skills,f"{issue.get('language') or ''} {text}"),
      "experience_compatibility":min(1,len(skills)/8),
      "difficulty_preference":1 if not profile.get("preferred_difficulty") or profile["preferred_difficulty"]==issue.get("difficulty") else .45,
      "interest_compatibility":overlap(interests,text)}
    base=sum(raw[k]*weights[k] for k in weights)*100
    penalty=0
    if issue["availability"]=="potentially_stale": penalty+=8
    if not issue.get("body","").strip(): penalty+=5
    feedback_adjust={"relevant":3,"interested":3,"not_relevant":-12,"too_difficult":-6,"too_easy":-2,"skipped":-3,"attempted":1,"completed":-100,"already_solved":-100}
    delta=feedback_adjust.get((feedback or {}).get("feedback"),0)
    final=max(0,min(100,base-penalty+delta))
    return {"relevance_score":round(final,2),"score_breakdown":{k:round(v*100,2) for k,v in raw.items()},
      "adjustments":{"freshness_or_quality_penalty":penalty,"feedback_adjustment":delta},
      "_base_score":base}

def annotate_similar_issues(items: list[dict], threshold: float = .86):
    if len(items) < 2:
        return items
    documents = [f"{item.get('title','')} {item.get('body','')[:1200]}" for item in items]
    try:
        matrix = TfidfVectorizer(ngram_range=(1, 2), stop_words="english").fit_transform(documents)
        similarity = cosine_similarity(matrix)
    except ValueError:
        return items
    for left in range(len(items)):
        for right in range(left + 1, len(items)):
            if similarity[left, right] >= threshold:
                match = items[right]
                items[left].setdefault("similar_issues", []).append({"title": match.get("title"), "url": match.get("html_url") or match.get("issue_url")})
                items[right].setdefault("similar_issues", []).append({"title": items[left].get("title"), "url": items[left].get("html_url") or items[left].get("issue_url")})
                items[left].setdefault("warnings", []).append("Highly similar issue text found; check for an existing duplicate.")
                items[right].setdefault("warnings", []).append("Highly similar issue text found; check for an existing duplicate.")
    return items

def rank_issues(profile: dict, issues: list[dict], feedback_by_issue: dict | None = None, limit: int = 20) -> list[dict]:
    """Apply eligibility filters, feedback adjustments and deterministic descending relevance ranking."""
    feedback_by_issue = feedback_by_issue or {}
    ranked = []
    for issue in issues:
        if issue.get("state") != "open" or issue.get("assignees"):
            continue
        feedback = feedback_by_issue.get(issue.get("issue_id"))
        if feedback and feedback.get("feedback") in ("completed", "already_solved"):
            continue
        scored = score_issue(profile, issue, feedback)
        result = {**issue, **scored}
        result.pop("_base_score", None)
        ranked.append(result)
    ranked.sort(key=lambda item: (-item["relevance_score"], item.get("issue_id", "")))
    return ranked[:limit]
