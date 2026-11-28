"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { 
  ArrowLeft, 
  ExternalLink, 
  Bookmark, 
  CheckCircle2, 
  AlertTriangle, 
  BookOpen, 
  Code2, 
  Cpu, 
  ShieldCheck, 
  Sparkles,
  TrendingUp,
  Info,
  Clock,
  Github
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { VikingNotchedCard } from "@/components/ui/VikingNotchedCard";
import { VikingShieldBadge } from "@/components/ui/VikingShieldBadge";
import { StatusPill } from "@/components/ui/StatusPill";
import { TechnicalCrosshair } from "@/components/ui/TechnicalCrosshair";
import { Issue } from "@/lib/types";
import { getStoredUsername, getRecommendations, recordFeedback } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";

export default function RecommendationExplanationPage() {
  const params = useParams();
  const { toast } = useToast();

  const id = params?.id as string;
  const [issue, setIssue] = useState<Issue | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoadingIssue, setIsLoadingIssue] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadIssue() {
      setIsLoadingIssue(true);
      try {
        const cached = window.sessionStorage.getItem("matchmaker.recommendations");
        const cachedItems: Issue[] = cached ? JSON.parse(cached) : [];
        const cachedIssue = cachedItems.find((item) => item.id === id);

        if (cachedIssue) {
          if (!cancelled) setIssue(cachedIssue);
          return;
        }

        const username = getStoredUsername();
        if (!username) {
          if (!cancelled) setIssue(null);
          return;
        }

        const refreshedItems = await getRecommendations(username);
        const refreshedIssue = refreshedItems.find((item) => item.id === id);
        if (!cancelled) setIssue(refreshedIssue || null);
      } catch {
        if (!cancelled) setIssue(null);
      } finally {
        if (!cancelled) setIsLoadingIssue(false);
      }
    }

    void loadIssue();
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    setIsSaved(Boolean(issue?.savedStatus));
  }, [issue]);

  const handleToggleSave = () => {
    if (!issue) return;
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);
    try {
      const cached = window.sessionStorage.getItem("matchmaker.recommendations");
      const items: Issue[] = cached ? JSON.parse(cached) : [];
      const updated = items.map((item) =>
        item.id === issue.id
          ? { ...item, savedStatus: nextSaved ? "interested" as const : null }
          : item
      );
      window.sessionStorage.setItem("matchmaker.recommendations", JSON.stringify(updated));
    } catch {
      // Persisted backend feedback remains the source of truth if the session cache is unavailable.
    }
    const activeUsername = getStoredUsername();
    if (activeUsername) {
      void recordFeedback(activeUsername, issue.id, nextSaved ? "interested" : "skipped").catch(() => {
        toast({ title: "Feedback Not Saved", description: "The backend could not store this issue preference.", type: "error" });
      });
    }
    toast({
      title: nextSaved ? "Saved to Workspace" : "Removed from Saved",
      description: `${issue.repository} #${issue.issueNumber} saved state updated.`,
      type: nextSaved ? "success" : "info",
    });
  };

  if (!issue) {
    return (
      <div className="flex-1 flex items-center justify-center bg-viking-dark p-8">
        <div className="max-w-lg text-center space-y-4">
          <h1 className="font-mono text-lg font-bold text-white uppercase">
            {isLoadingIssue ? "Loading Live Issue Details" : "Issue Not Found"}
          </h1>
          <p className="text-sm text-gray-400">
            {isLoadingIssue
              ? "Checking the current recommendation results from the backend."
              : "This issue is no longer in the current recommendation results. Return to Discover and refresh your matches."}
          </p>
          <Link href="/discover" className="inline-flex px-4 py-2 bg-viking-crimson text-white font-mono text-xs uppercase">Back to Discover</Link>
        </div>
      </div>
    );
  }

  const dimensions = [
    { label: "Skill Compatibility", score: issue.breakdown.skillCompatibility, color: "text-emerald-400", bg: "bg-emerald-400" },
    { label: "Technology Compatibility", score: issue.breakdown.technologyCompatibility, color: "text-viking-steel", bg: "bg-viking-steel" },
    { label: "Semantic Relevance", score: issue.breakdown.semanticRelevance || 0, color: "text-viking-crimson", bg: "bg-viking-crimson" },
    { label: "Experience Compatibility", score: issue.breakdown.experienceCompatibility, color: "text-viking-amber", bg: "bg-viking-amber" },
    { label: "Difficulty Alignment", score: issue.breakdown.difficultyCompatibility, color: "text-white", bg: "bg-white" },
    { label: "Interest Compatibility", score: issue.breakdown.interestCompatibility, color: "text-viking-crimson", bg: "bg-viking-crimson" },
  ];

  return (
    <div className="flex-1 flex bg-viking-dark">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/discover"
            className="font-mono text-xs text-gray-400 hover:text-white flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK TO DISCOVER ISSUES</span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleSave}
              className={`px-3 py-1.5 font-mono text-xs border flex items-center gap-1.5 transition-colors ${
                isSaved
                  ? "bg-viking-amber/20 border-viking-amber text-viking-amber font-bold"
                  : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isSaved ? "currentColor" : "none"} />
              <span>{isSaved ? "SAVED" : "SAVE ISSUE"}</span>
            </button>

            <a
              href={issue.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-1.5 bg-viking-crimson hover:bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md transition-all"
            >
              <span>View on GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* ISSUE HEADER CARD */}
        <VikingNotchedCard variant="dark" specTag="RECOMMENDATION SPEC" className="p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-white/10">
            <div className="space-y-3 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <img
                  src={issue.ownerAvatar}
                  alt={issue.owner}
                  className="w-8 h-8 border border-white/20"
                />
                <span className="font-mono text-sm text-gray-300 font-bold">
                  {issue.repository}
                </span>
                <span className="text-gray-600 font-mono text-xs">•</span>
                <span className="font-mono text-xs text-gray-400">
                  #{issue.issueNumber}
                </span>
                <StatusPill
                  label={
                    issue.isAssigned
                      ? "ASSIGNED"
                      : issue.availability === "potentially_stale"
                        ? "POTENTIALLY STALE"
                        : "UNASSIGNED — VERIFY"
                  }
                  variant="warning"
                  size="sm"
                />
                <span className="font-mono text-xs text-gray-500">
                  Updated {issue.lastActivity}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-white leading-snug">
                {issue.title}
              </h1>

              <div className="flex flex-wrap gap-2 pt-1">
                {issue.labels.map((lbl) => (
                  <span
                    key={lbl.name}
                    className="px-2.5 py-0.5 bg-white/5 border border-white/10 text-gray-300 font-mono text-xs"
                  >
                    #{lbl.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Overall Match Score Shield Callout */}
            <div className="flex-shrink-0 flex flex-col items-center p-6 bg-viking-dark border border-white/20 viking-chamfer-br space-y-2 min-w-[160px] text-center">
              <div className="w-3 h-4 viking-hazard-stripe mb-1" />
              <span className="font-mono text-[10px] text-gray-400 uppercase tracking-widest">
                OVERALL MATCH
              </span>
              <div className="text-5xl font-mono font-black text-white">
                {issue.matchScore}%
              </div>
              <span className="font-mono text-[9px] text-emerald-400 uppercase tracking-widest">
                {issue.matchScore >= 75 ? "STRONG RELEVANCE" : issue.matchScore >= 50 ? "MODERATE RELEVANCE" : "LOW RELEVANCE"}
              </span>
            </div>
          </div>

          {/* Description summary */}
          <div className="space-y-2">
            <span className="font-mono text-xs text-gray-500 uppercase tracking-wider block">
              ISSUE SUMMARY & SCOPE
            </span>
            <p className="text-sm text-gray-300 leading-relaxed max-w-4xl">
              {issue.summary}
            </p>
          </div>
        </VikingNotchedCard>

        {/* 5-DIMENSION COMPATIBILITY BREAKDOWN */}
        <VikingNotchedCard variant="dark" specTag="COMPATIBILITY METRICS" className="p-8 space-y-6">
          <div className="space-y-1">
            <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-viking-crimson" />
              Multidimensional Compatibility Breakdown
            </h3>
            <p className="text-xs text-gray-400 font-mono">
              Calculated across six configurable heuristic signals from public repository and issue evidence
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {dimensions.map((dim) => (
              <div key={dim.label} className="p-4 bg-white/[0.02] border border-white/5 space-y-2 font-mono">
                <span className="text-[10px] text-gray-400 uppercase block line-clamp-1">
                  {dim.label}
                </span>
                <div className={`text-2xl font-bold ${dim.color}`}>
                  {dim.score}%
                </div>
                <div className="w-full bg-white/10 h-1.5 overflow-hidden">
                  <div
                    className={`${dim.bg} h-full transition-all duration-500`}
                    style={{ width: `${dim.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Critical Disclaimer */}
          <div className="p-3 bg-white/[0.01] border border-white/5 flex items-start gap-2.5 font-mono text-[11px] text-gray-400">
            <Info className="w-4 h-4 text-viking-steel flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-gray-300">Methodology Note:</strong> Match scores are weighted relevance heuristics derived from public repository evidence and issue text. They are not completion probabilities or guarantees of issue availability or pull request approval.
            </p>
          </div>
        </VikingNotchedCard>

        {/* EXPLANATION: "WHY THIS ISSUE MATCHES YOU" */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column (7 cols): Justifications & Skills */}
          <div className="lg:col-span-7 space-y-6">
            {/* Why this matches you */}
            <VikingNotchedCard variant="dark" specTag="JUSTIFICATIONS" className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-400 inline-block" />
                <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                  Why this issue matches you
                </h3>
              </div>

              <div className="space-y-3 font-mono text-xs">
                {issue.whyMatches.map((reason, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-white/[0.02] border border-white/5">
                    <span className="text-viking-crimson font-bold flex-shrink-0">0{idx + 1} //</span>
                    <p className="text-gray-300 leading-relaxed">{reason}</p>
                  </div>
                ))}
              </div>
            </VikingNotchedCard>

            {/* Skills You Have vs Skills You Need */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Skills You Have */}
              <VikingNotchedCard variant="dark" specTag="PUBLIC REPOSITORY EVIDENCE" className="p-5 space-y-3">
                <span className="font-mono text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Skills you already have
                </span>
                <ul className="space-y-2 font-mono text-xs text-gray-300">
                  {issue.skillsYouHave.map((sk) => (
                    <li key={sk} className="flex items-center gap-2">
                      <span className="w-1 h-1 bg-emerald-400 rounded-full" />
                      <span>{sk}</span>
                    </li>
                  ))}
                </ul>
              </VikingNotchedCard>

              {/* Skills You May Need */}
              <VikingNotchedCard variant="dark" specTag="GROWTH AREAS" className="p-5 space-y-3">
                <span className="font-mono text-xs font-bold text-viking-amber uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-viking-amber" />
                  Skills you may need
                </span>
                <ul className="space-y-2 font-mono text-xs text-gray-300">
                  {issue.skillsYouMayNeed.map((sk) => (
                    <li key={sk} className="flex items-center gap-2">
                      <span className="w-1 h-1 bg-viking-amber rounded-full" />
                      <span>{sk}</span>
                    </li>
                  ))}
                </ul>
              </VikingNotchedCard>
            </div>
          </div>

          {/* Right Column (5 cols): Potential Challenges & Curated Resources */}
          <div className="lg:col-span-5 space-y-6">
            {/* Potential Challenges */}
            <VikingNotchedCard variant="dark" specTag="FRICTION ANALYSIS" className="p-6 space-y-4">
              <span className="font-mono text-xs font-bold text-viking-crimson uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-viking-crimson" />
                Potential Challenges & Caveats
              </span>
              <div className="space-y-2.5 font-mono text-xs text-gray-400">
                {issue.potentialChallenges.map((ch, idx) => (
                  <div key={idx} className="p-3 bg-red-950/20 border border-viking-crimson/30 space-y-1">
                    <span className="text-[10px] text-viking-crimson uppercase font-bold">WARNING {idx + 1}</span>
                    <p className="text-gray-300 leading-relaxed text-[11px]">{ch}</p>
                  </div>
                ))}
              </div>
            </VikingNotchedCard>

            {/* Suggested Preparation Resources */}
            <VikingNotchedCard variant="dark" specTag="CURATED DOCS" className="p-6 space-y-4">
              <span className="font-mono text-xs font-bold text-viking-steel uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-viking-steel" />
                Suggested Preparation Resources
              </span>
              <div className="space-y-2 font-mono text-xs">
                {issue.suggestedResources.map((res) => (
                  <a
                    key={res.title}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/20 transition-all flex items-center justify-between group"
                  >
                    <span className="text-gray-300 group-hover:text-white line-clamp-1 text-[11px]">
                      {res.title}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-500 group-hover:text-viking-steel flex-shrink-0" />
                  </a>
                ))}
              </div>
            </VikingNotchedCard>
          </div>
        </div>
      </main>
    </div>
  );
}
