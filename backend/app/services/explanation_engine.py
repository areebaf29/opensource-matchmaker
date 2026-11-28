"""Evidence-grounded explanations for ranked issues."""
import re
from app.services.profile_analyzer import SKILL_TERMS

def explain(profile: dict,issue: dict,score: dict):
    skills=[s["name"] for s in profile.get("skills",[])]
    text=f"{issue.get('title','')} {issue.get('body','')} {' '.join(issue.get('labels',[]))}".lower()
    relevant=[s for s in skills if s.lower() in text]
    requirements=[x for x in SKILL_TERMS if re.search(r"(?<![a-z0-9])"+re.escape(x)+r"(?![a-z0-9])",text)]
    missing=[x for x in requirements if x not in skills]
    return {"summary":f"{score['relevance_score']:.1f}/100 heuristic relevance; not a probability of successfully completing or merging.",
      "relevant_skills":relevant,"technology_overlap":[issue["language"]] if issue.get("language") else [],
      "difficulty_fit":issue.get("_difficulty_reasons",[]),"missing_skills":missing[:8],
      "potential_challenges":issue.get("warnings",[]),
      "evidence":["Public repository language, description and README signals were used for developer skill extraction.",
       "Issue title, description, labels, assignees and timestamps were retrieved from GitHub."]}
