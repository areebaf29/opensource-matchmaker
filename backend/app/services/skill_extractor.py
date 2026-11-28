"""Evidence-aware skill extraction from public repository metadata."""
import re
from datetime import datetime
from app.services.profile_analyzer import SKILL_TERMS

def extract_skills(repositories: list[dict], self_declared: list[str] | None = None) -> list[dict]:
    evidence: dict[str, list[tuple[str, float, datetime | None]]] = {}
    for repo in repositories:
        date_text = repo.get("pushed_at") or repo.get("updated_at")
        try:
            observed = datetime.fromisoformat(date_text.replace("Z", "+00:00")) if date_text else None
        except (ValueError, AttributeError):
            observed = None
        for language in (repo.get("_languages") or {}).keys():
            evidence.setdefault(language.lower(), []).append(("repository_language", .90, observed))
        content = " ".join([repo.get("name") or "", repo.get("description") or "", repo.get("_readme") or ""]).lower()
        for term in SKILL_TERMS:
            if re.search(r"(?<![a-z0-9])" + re.escape(term) + r"(?![a-z0-9])", content):
                evidence.setdefault(term, []).append(("repository_metadata_or_readme", .65, observed))
    for term in self_declared or []:
        clean = term.strip().lower()
        if clean:
            evidence.setdefault(clean, []).append(("self_declared", .45, None))
    skills = []
    for name, items in sorted(evidence.items()):
        latest = max((item[2] for item in items if item[2]), default=None)
        skills.append({
            "name": name,
            "evidence_source": ", ".join(sorted({item[0] for item in items})),
            "evidence_strength": max(item[1] for item in items),
            "confidence": round(min(.98, max(item[1] for item in items) + .05 * (len(items) - 1)), 2),
            "last_observed": latest.isoformat() if latest else None,
        })
    return skills
