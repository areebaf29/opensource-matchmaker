"""Explainable heuristic issue difficulty estimator."""

def classify_difficulty(title: str, body: str, labels: list[str], dependencies: int = 0):
    text=f"{title} {body}".lower(); labs=" ".join(labels).lower()
    if any(x in labs for x in ["good first issue","beginner","documentation","typo","starter"]):
        return "beginner",.88,["Beginner-oriented label detected."]
    advanced=["architecture","performance","security","breaking change","distributed","race condition"]
    if dependencies>=4 or sum(x in text for x in advanced)>=2 or any(x in labs for x in ["advanced","complex","large"]):
        return "advanced",.72,["Advanced scope or dependency indicators detected."]
    if any(x in labs for x in ["intermediate","bug","enhancement"]) or len(body)>900:
        return "intermediate",.62,["Issue label or description length indicates moderate scope."]
    if not body.strip(): return "intermediate",.30,["Missing description; low-confidence estimate."]
    return "beginner",.45,["Heuristic default; insufficient complexity signals."]
