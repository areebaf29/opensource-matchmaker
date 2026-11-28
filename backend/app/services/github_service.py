"""Resilient, cached GitHub REST client and repository metadata enrichment."""
import asyncio
import base64
import copy
import time
import httpx
from app.core.config import settings

class GitHubAPIError(RuntimeError): pass

GITHUB_RESPONSE_CACHE: dict[tuple, tuple[float, object]] = {}

class GitHubService:
    def __init__(self, transport: httpx.AsyncBaseTransport | None = None):
        headers = {"Accept":"application/vnd.github+json", "X-GitHub-Api-Version":"2022-11-28"}
        if settings.github_token: headers["Authorization"] = f"Bearer {settings.github_token}"
        self.client = httpx.AsyncClient(base_url=settings.github_api_base, headers=headers, timeout=settings.github_timeout_seconds, transport=transport)

    async def close(self): await self.client.aclose()

    async def get(self, path: str, params: dict | None = None):
        cache_key = (path, tuple(sorted((params or {}).items())))
        cached = GITHUB_RESPONSE_CACHE.get(cache_key)
        if cached and time.monotonic() - cached[0] < 45:
            return copy.deepcopy(cached[1])
        for attempt in range(settings.github_max_retries + 1):
            try:
                response = await self.client.get(path, params=params)
            except httpx.TimeoutException:
                if attempt < settings.github_max_retries:
                    await asyncio.sleep(min(2 ** attempt, 8)); continue
                raise GitHubAPIError("GitHub request timed out.")
            except httpx.HTTPError as exc:
                if attempt < settings.github_max_retries:
                    await asyncio.sleep(min(2 ** attempt, 8)); continue
                raise GitHubAPIError(f"GitHub network error: {exc}") from exc
            if response.status_code in (403,429) and (response.headers.get("X-RateLimit-Remaining") == "0" or response.headers.get("Retry-After")):
                if attempt < settings.github_max_retries:
                    delay = int(response.headers.get("Retry-After", "2"))
                    await asyncio.sleep(min(delay, 30)); continue
                raise GitHubAPIError("GitHub rate limit reached. Retry later or configure GITHUB_TOKEN.")
            if response.status_code in (500,502,503,504) and attempt < settings.github_max_retries:
                await asyncio.sleep(min(2 ** attempt, 8)); continue
            if response.status_code == 404: raise GitHubAPIError("GitHub resource not found.")
            if response.status_code >= 400: raise GitHubAPIError(f"GitHub API HTTP {response.status_code}: {response.text[:200]}")
            payload = response.json()
            GITHUB_RESPONSE_CACHE[cache_key] = (time.monotonic(), copy.deepcopy(payload))
            return payload
        raise GitHubAPIError("GitHub request failed after retries.")

    async def pages(self, path: str, params: dict | None = None, max_pages: int = 3):
        results = []
        for page in range(1, max_pages + 1):
            payload = await self.get(path, dict(params or {}, per_page=100, page=page))
            if not isinstance(payload, list): return payload
            results.extend(payload)
            if len(payload) < 100: break
        return results

    async def profile(self, username): return await self.get(f"/users/{username}")
    async def repos(self, username):
        return await self.pages(f"/users/{username}/repos", {"sort":"updated","direction":"desc","type":"owner"}, 3)
    async def repo_languages(self, full_name): return await self.get(f"/repos/{full_name}/languages")
    async def readme(self, full_name):
        try:
            payload = await self.get(f"/repos/{full_name}/readme")
            return base64.b64decode(payload.get("content","")).decode("utf-8", errors="ignore")
        except GitHubAPIError: return ""
    async def commit_samples(self, full_name, username):
        try: return await self.get(f"/repos/{full_name}/commits", {"author":username,"per_page":100,"page":1})
        except GitHubAPIError: return []

    async def close_context(self): await self.close()


REPOSITORY_LANGUAGE_CACHE: dict[str, tuple[float, str | None]] = {}

async def enrich_issues_with_languages(gh: GitHubService, items: list[dict]) -> list[dict]:
    names = sorted({i.get("repository_url", "").removeprefix("https://api.github.com/repos/") for i in items
                    if i.get("repository_url", "").startswith("https://api.github.com/repos/")})
    names = names[:10]  # Bound extra repo lookups to protect the unauthenticated API budget.
    sem = asyncio.Semaphore(5)
    async def fetch_language(full_name: str):
        cached = REPOSITORY_LANGUAGE_CACHE.get(full_name)
        if cached and time.monotonic() - cached[0] < 900:
            return full_name, cached[1]
        async with sem:
            try:
                payload = await gh.get(f"/repos/{full_name}")
                language = payload.get("language")
            except GitHubAPIError:
                language = None
        REPOSITORY_LANGUAGE_CACHE[full_name] = (time.monotonic(), language)
        return full_name, language
    languages = dict(await asyncio.gather(*(fetch_language(n) for n in names)))
    for item in items:
        full = item.get("repository_url", "").removeprefix("https://api.github.com/repos/")
        item["_repository_language"] = languages.get(full)
    return items
