import json
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    github_token: str | None = None
    database_url: str = "sqlite:///./matchmaker.db"
    cors_origins: str = "http://localhost:3000"
    github_api_base: str = "https://api.github.com"
    github_timeout_seconds: float = 15
    github_max_retries: int = 3
    issue_stale_days: int = 120
    profile_repository_limit: int = 10
    enable_embeddings: bool = False
    embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    match_weights_json: str | None = None
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        return [x.strip() for x in self.cors_origins.split(",") if x.strip()]

    @property
    def match_weights(self) -> dict[str, float]:
        defaults = {"skill_compatibility": .30, "semantic_relevance": .25,
          "technology_compatibility": .15, "experience_compatibility": .10,
          "difficulty_preference": .10, "interest_compatibility": .10}
        if not self.match_weights_json or not self.match_weights_json.strip():
            return defaults
        values = json.loads(self.match_weights_json)
        if set(values) != set(defaults) or any(float(v) < 0 for v in values.values()):
            raise ValueError("MATCH_WEIGHTS_JSON must provide six non-negative weights.")
        total = sum(map(float, values.values()))
        if total <= 0: raise ValueError("At least one match weight must be positive.")
        return {k: float(v) / total for k, v in values.items()}

settings = Settings()
