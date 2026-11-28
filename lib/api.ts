import type { DifficultyLevel, Issue } from "@/lib/types";

const API_BASE = (process.env.NEXT_PUBLIC_MATCHMAKER_API_URL || "http://localhost:8000/api/v1").replace(/\/$/, "");

export interface AnalyzePayload {
  username: string;
  self_declared_skills?: string[];
  preferred_difficulty?: "beginner" | "intermediate" | "advanced";
  preferred_languages?: string[];
  interests?: string[];
}

export interface BackendSkill {
  name: string;
  evidence_source: string;
  evidence_strength: number;
  confidence: number;
  last_observed: string | null;
}

export interface BackendProfile {
  username: string;
  name: string | null;
  avatar_url: string | null;
  bio: string | null;
  public_repos: number;
  repositories_analyzed: number;
  skills: BackendSkill[];
  data_limitations: string[];
  [key: string]: unknown;
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
      cache: "no-store",
    });
  } catch {
    throw new Error("Cannot reach the Matchmaker API. Start the FastAPI backend and verify NEXT_PUBLIC_MATCHMAKER_API_URL.");
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof payload.detail === "string" ? payload.detail : `API request failed (${response.status}).`;
    throw new Error(detail);
  }
  return payload as T;
}

export function analyzeProfile(payload: AnalyzePayload) {
  return apiRequest<BackendProfile>("/profile/analyze", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSkills(username: string, skills: string[]) {
  return apiRequest<{ username: string; skills: BackendSkill[] }>(
    `/profile/${encodeURIComponent(username)}/skills`,
    { method: "PUT", body: JSON.stringify({ skills }) },
  );
}

export function getStoredUsername(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("matchmaker.username");
}

function relativeTime(value: string): string {
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return "Unknown";
  const days = Math.max(0, Math.floor((Date.now() - timestamp) / 86_400_000));
  if (days === 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
}

function categoryFor(language: string | null, labels: string[]): Issue["category"] {
  const text = `${language || ""} ${labels.join(" ")}`.toLowerCase();
  if (/ml|machine-learning|ai|pytorch|tensorflow|model/.test(text)) return "AI/ML";
  if (/docker|kubernetes|ci|cd|devops|infra|deployment/.test(text)) return "DevOps";
  if (/mobile|android|ios|swift|kotlin/.test(text)) return "Mobile";
  if (/kernel|compiler|rust|c\+\+|memory|systems/.test(text)) return "Systems";
  if (/react|vue|angular|css|frontend|ui|web design/.test(text)) return "Frontend";
  return "Backend";
}

const languageColors: Record<string, string> = {
  TypeScript: "#3178c6", JavaScript: "#f1e05a", Python: "#3572a5",
  Rust: "#dea584", Go: "#00add8", Java: "#b07219", "C++": "#f34b7d",
  Ruby: "#701516", Swift: "#f05138", Kotlin: "#a97bff",
};

export function mapBackendIssue(raw: any): Issue {
  const owner = String(raw.repository || "unknown/repository").split("/")[0];
  const repoName = String(raw.repository || "unknown/repository");
  const labels: string[] = Array.isArray(raw.labels) ? raw.labels : [];
  const breakdown = raw.score_breakdown || {};
  const explanation = raw.explanation || {};
  const relevant: string[] = explanation.relevant_skills || [];
  const missing: string[] = explanation.missing_skills || [];
  const language = raw.language || "Unknown";
  const difficulty = (String(raw.difficulty || "intermediate").charAt(0).toUpperCase() +
    String(raw.difficulty || "intermediate").slice(1)) as DifficultyLevel;
  const matchReasons = [
    ...relevant.map((skill: string) => `Your public repository evidence includes ${skill}.`),
    ...(language !== "Unknown" ? [`The issue repository primarily uses ${language}.`] : []),
  ];
  if (!matchReasons.length) matchReasons.push("Ranked using the configured skill, semantic, technology and preference signals.");
  return {
    id: String(raw.issue_id),
    issueNumber: Number(raw.number),
    title: String(raw.title || "Untitled issue"),
    repository: repoName,
    owner,
    ownerAvatar: `https://github.com/${owner}.png`,
    language,
    languageColor: languageColors[language] || "#8b949e",
    labels: labels.map((name) => ({ name, color: "#8b949e" })),
    difficulty,
    matchScore: Number(raw.relevance_score || 0),
    breakdown: {
      overall: Number(raw.relevance_score || 0),
      skillCompatibility: Number(breakdown.skill_compatibility || 0),
      technologyCompatibility: Number(breakdown.technology_compatibility || 0),
      semanticRelevance: Number(breakdown.semantic_relevance || 0),
      experienceCompatibility: Number(breakdown.experience_compatibility || 0),
      difficultyCompatibility: Number(breakdown.difficulty_preference || 0),
      interestCompatibility: Number(breakdown.interest_compatibility || 0),
    },
    isAssigned: Boolean(raw.assignees?.length),
    assignedTo: raw.assignees?.[0],
    lastActivity: relativeTime(String(raw.updated_at || "")),
    estimatedHours: "Not estimated",
    summary: String(raw.body || "No issue description provided."),
    whyMatches: matchReasons,
    skillsYouHave: relevant,
    skillsYouMayNeed: missing,
    potentialChallenges: Array.isArray(explanation.potential_challenges) ? explanation.potential_challenges : (raw.warnings || []),
    suggestedResources: [],
    githubUrl: String(raw.issue_url || ""),
    updatedAt: String(raw.updated_at || ""),
    availability: String(raw.availability || "unknown"),
    savedStatus: ["interested", "attempted", "completed"].includes(raw.feedback_status)
      ? raw.feedback_status
      : null,
    category: categoryFor(language, labels),
  };
}

export async function getRecommendations(username: string): Promise<Issue[]> {
  const payload = await apiRequest<{ items: any[] }>(`/recommendations/${encodeURIComponent(username)}?limit=100`);
  const issues = (payload.items || []).map(mapBackendIssue);
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem("matchmaker.recommendations", JSON.stringify(issues));
  }
  return issues;
}

export function recordFeedback(username: string, issueId: string, feedback: string) {
  return apiRequest<{ accepted: boolean }>("/recommendations/feedback", {
    method: "POST",
    body: JSON.stringify({ username, issue_id: issueId, feedback }),
  });
}
