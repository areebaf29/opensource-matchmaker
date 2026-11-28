export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export interface MatchScoreBreakdown {
  overall: number; // 0 - 100
  skillCompatibility: number;
  technologyCompatibility: number;
  semanticRelevance?: number;
  experienceCompatibility: number;
  difficultyCompatibility: number;
  interestCompatibility: number;
}

export interface Issue {
  id: string;
  issueNumber: number;
  title: string;
  repository: string;
  owner: string;
  ownerAvatar: string;
  language: string;
  languageColor: string;
  labels: { name: string; color: string }[];
  difficulty: DifficultyLevel;
  matchScore: number;
  breakdown: MatchScoreBreakdown;
  isAssigned: boolean;
  assignedTo?: string;
  lastActivity: string; // e.g. "2 hours ago"
  estimatedHours: string;
  summary: string;
  whyMatches: string[];
  skillsYouHave: string[];
  skillsYouMayNeed: string[];
  potentialChallenges: string[];
  suggestedResources: { title: string; url: string; type: "doc" | "tutorial" | "repo" }[];
  githubUrl: string;
  savedStatus?: "interested" | "attempted" | "completed" | "skipped" | null;
  savedAt?: string;
  updatedAt?: string;
  availability?: string;
  category: "Frontend" | "Backend" | "DevOps" | "AI/ML" | "Systems" | "Mobile";
}

export interface DeveloperProfile {
  username: string;
  fullName: string;
  avatarUrl: string;
  bio: string;
  skillScore: number;
  weeklyAvailabilityHours: number;
  preferredDifficulty: DifficultyLevel;
  primaryLanguages: { name: string; percentage: number; color: string }[];
  technologies: string[];
  preferredContributionAreas: string[];
  preferredRepoTypes: string[];
  preferredLabels: string[];
  totalSaved: number;
  totalAttempted: number;
  totalCompleted: number;
  contributionStreakDays: number;
  detectedSkills: { name: string; level: "Proficient" | "Familiar" | "Learning"; confidence: number }[];
}

export interface SkillGapInsight {
  technology: string;
  frequencyInMatches: number;
  impactScore: number; // 0 - 100
  recommendedAction: string;
  matchingReposCount: number;
}
