"use client";

import React, { useState, useMemo, useEffect } from "react";
import { 
  Compass, 
  Search, 
  Filter, 
  SlidersHorizontal, 
  RotateCcw, 
  Check,
  ChevronDown,
  Layers,
  ArrowUpDown
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { IssueCard } from "@/components/issues/IssueCard";
import { VikingNotchedCard } from "@/components/ui/VikingNotchedCard";
import { TechnicalCrosshair } from "@/components/ui/TechnicalCrosshair";
import { getRecommendations, getStoredUsername, recordFeedback } from "@/lib/api";
import { Issue, DifficultyLevel } from "@/lib/types";

export default function DiscoverPage() {
  const [issuesList, setIssuesList] = useState<Issue[]>([]);
  const [username, setUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [minMatchScore, setMinMatchScore] = useState<number>(0);
  const [showOnlyUnassigned, setShowOnlyUnassigned] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<"best" | "recent" | "difficulty" | "relevance">("best");

  const languages = ["All", ...Array.from(new Set(issuesList.map((issue) => issue.language).filter((language) => language && language !== "Unknown")))];
  useEffect(() => {
    const activeUsername = getStoredUsername();
    setUsername(activeUsername);
    if (!activeUsername) {
      setApiError("No analyzed GitHub profile is saved. Start from the homepage and complete the profile analysis.");
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    getRecommendations(activeUsername)
      .then((items) => { if (!cancelled) setIssuesList(items); })
      .catch((error) => { if (!cancelled) setApiError(error instanceof Error ? error.message : "Could not load live recommendations."); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const difficulties = ["All", "Beginner", "Intermediate", "Advanced"];
  const categories = ["All", "Frontend", "Backend", "Systems", "DevOps", "AI/ML"];

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedLanguage("All");
    setSelectedDifficulty("All");
    setSelectedCategory("All");
    setMinMatchScore(0);
    setShowOnlyUnassigned(false);
    setSortBy("best");
  };

  const filteredIssues = useMemo(() => {
    return issuesList
      .filter((iss) => {
        // Search
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          const matchTitle = iss.title.toLowerCase().includes(q);
          const matchRepo = iss.repository.toLowerCase().includes(q);
          const matchSumm = iss.summary.toLowerCase().includes(q);
          if (!matchTitle && !matchRepo && !matchSumm) return false;
        }
        // Language
        if (selectedLanguage !== "All" && iss.language !== selectedLanguage) {
          return false;
        }
        // Difficulty
        if (selectedDifficulty !== "All" && iss.difficulty !== selectedDifficulty) {
          return false;
        }
        // Category
        if (selectedCategory !== "All" && iss.category !== selectedCategory) {
          return false;
        }
        // Match Score
        if (iss.matchScore < minMatchScore) {
          return false;
        }
        // Unassigned
        if (showOnlyUnassigned && iss.isAssigned) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "best" || sortBy === "relevance") {
          return b.matchScore - a.matchScore;
        }
        if (sortBy === "difficulty") {
          const rank = { Beginner: 1, Intermediate: 2, Advanced: 3 };
          return rank[a.difficulty] - rank[b.difficulty];
        }
        if (sortBy === "recent") {
          return Date.parse(b.updatedAt || "") - Date.parse(a.updatedAt || "");
        }
        return 0;
      });
  }, [issuesList, searchQuery, selectedLanguage, selectedDifficulty, selectedCategory, minMatchScore, showOnlyUnassigned, sortBy]);

  return (
    <div className="flex-1 flex bg-viking-dark">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-viking-dark-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-viking-crimson inline-block" />
              <span className="font-mono text-xs text-viking-crimson uppercase tracking-widest font-bold">
                CATALOG // DISCOVERY
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight flex items-center gap-3">
              <span>Matched Open-Source Issues</span>
              <span className="px-2.5 py-0.5 bg-white/10 text-gray-300 font-mono text-sm border border-white/20">
                {filteredIssues.length}
              </span>
            </h1>
            <p className="text-xs text-gray-400 font-mono">
              RANKED BY DEEP SKILL AFFINITY • MAINTAINER RESPONSIVENESS • FRICTION WARNINGS
            </p>
          </div>

          {/* Quick Sort Control */}
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="text-gray-500 uppercase">SORT BY:</span>
            <div className="flex bg-viking-dark-card border border-white/10 p-0.5">
              {[
                { id: "best", label: "Best Match" },
                { id: "difficulty", label: "Difficulty" },
                { id: "recent", label: "Recency" },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSortBy(s.id as any)}
                  className={`px-3 py-1 text-xs transition-colors ${
                    sortBy === s.id
                      ? "bg-white/10 text-white font-bold"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Discovery Layout: Filter Sidebar (Left) + Issue Grid (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: FILTER PANEL (VIKING KRAN CATALOG INSPIRATION) */}
          <div className="lg:col-span-4 space-y-6">
            <VikingNotchedCard variant="dark" specTag="FILTER CRITERIA" className="p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="font-mono text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-viking-crimson" />
                  Filter Issues
                </span>
                <button
                  onClick={handleResetFilters}
                  className="font-mono text-[10px] text-gray-400 hover:text-white flex items-center gap-1 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset All ×</span>
                </button>
              </div>

              {/* Search query */}
              <div className="space-y-2">
                <label className="font-mono text-xs text-gray-400 uppercase block">
                  Keyword / Repository
                </label>
                <div className="relative flex items-center bg-white/5 border border-white/10 px-3 py-2 focus-within:border-white/30">
                  <Search className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g. streaming, tokio, vercel..."
                    className="w-full bg-transparent font-mono text-xs text-white focus:outline-none placeholder:text-gray-600"
                  />
                </div>
              </div>

              {/* Language Selection */}
              <div className="space-y-2">
                <label className="font-mono text-xs text-gray-400 uppercase block">
                  Programming Language
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {languages.map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setSelectedLanguage(lang)}
                      className={`px-2.5 py-1 font-mono text-xs border transition-colors ${
                        selectedLanguage === lang
                          ? "bg-viking-crimson/20 border-viking-crimson text-white font-bold"
                          : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Difficulty Selection */}
              <div className="space-y-2">
                <label className="font-mono text-xs text-gray-400 uppercase block">
                  Difficulty Level
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {difficulties.map((diff) => (
                    <button
                      key={diff}
                      onClick={() => setSelectedDifficulty(diff)}
                      className={`px-2.5 py-1 font-mono text-xs border transition-colors ${
                        selectedDifficulty === diff
                          ? "bg-viking-amber/20 border-viking-amber text-white font-bold"
                          : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Selection */}
              <div className="space-y-2">
                <label className="font-mono text-xs text-gray-400 uppercase block">
                  Contribution Category
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2 py-1 font-mono text-[11px] border transition-colors ${
                        selectedCategory === cat
                          ? "bg-viking-steel/20 border-viking-steel text-white font-bold"
                          : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Minimum Match Score Slider */}
              <div className="space-y-3 pt-2 border-t border-white/5">
                <div className="flex justify-between items-center font-mono text-xs">
                  <span className="text-gray-400 uppercase">MIN MATCH SCORE:</span>
                  <span className="text-viking-crimson font-bold">{minMatchScore}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="95"
                  step="5"
                  value={minMatchScore}
                  onChange={(e) => setMinMatchScore(Number(e.target.value))}
                  className="w-full accent-viking-crimson bg-white/10 h-1.5 cursor-pointer"
                />
                <div className="flex justify-between font-mono text-[10px] text-gray-600">
                  <span>50% (Broad)</span>
                  <span>95% (Laser Fit)</span>
                </div>
              </div>

              {/* Unassigned Toggle */}
              <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                <span className="font-mono text-xs text-gray-300">
                  Only Unassigned Tickets
                </span>
                <input
                  type="checkbox"
                  checked={showOnlyUnassigned}
                  onChange={(e) => setShowOnlyUnassigned(e.target.checked)}
                  className="w-4 h-4 accent-viking-crimson bg-white/10 border-white/20 rounded-none cursor-pointer"
                />
              </div>
            </VikingNotchedCard>
          </div>

          {/* RIGHT: ISSUE CARDS GRID */}
          <div className="lg:col-span-8 space-y-6">
            {feedbackError && (
              <p className="p-3 border border-viking-amber/30 bg-viking-amber/10 text-xs font-mono text-viking-amber">
                {feedbackError}
              </p>
            )}
            {isLoading ? (
              <VikingNotchedCard variant="dark" className="p-12 text-center space-y-3">
                <h4 className="font-mono text-sm font-bold text-white uppercase">Analyzing Live Recommendations</h4>
                <p className="text-xs text-gray-400 font-mono">Retrieving current GitHub issue status and calculating your match scores.</p>
              </VikingNotchedCard>
            ) : apiError ? (
              <VikingNotchedCard variant="dark" className="p-8 space-y-3">
                <h4 className="font-mono text-sm font-bold text-viking-crimson uppercase">Live API Unavailable</h4>
                <p className="text-xs text-gray-300 font-mono">{apiError}</p>
              </VikingNotchedCard>
            ) : filteredIssues.length === 0 ? (
              <VikingNotchedCard variant="dark" className="p-12 text-center space-y-4">
                <div className="w-10 h-10 mx-auto viking-hazard-stripe opacity-60" />
                <h4 className="font-mono text-base font-bold text-white uppercase">
                  No Matching Issues Found
                </h4>
                <p className="text-xs text-gray-400 font-mono max-w-sm mx-auto">
                  Try lowering the match score threshold or clearing active language filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-mono text-xs uppercase"
                >
                  Reset Filter Parameters
                </button>
              </VikingNotchedCard>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredIssues.map((issue) => (
                  <IssueCard 
                    key={issue.id} 
                    issue={issue}
                    onSaveToggle={(id, saved) => {
                      setIssuesList((prev) => {
                        const updated = prev.map((item) =>
                          item.id === id
                            ? { ...item, savedStatus: saved ? "interested" as const : null }
                            : item
                        );
                        window.sessionStorage.setItem("matchmaker.recommendations", JSON.stringify(updated));
                        return updated;
                      });
                      if (username) {
                        void recordFeedback(username, id, saved ? "interested" : "skipped").catch(() => {
                          setFeedbackError("The issue was updated locally, but feedback could not be saved to the backend.");
                        });
                      }
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
