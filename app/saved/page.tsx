"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Bookmark, 
  ExternalLink, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  HelpCircle, 
  ArrowRight,
  Filter,
  Layers,
  Sparkles
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { VikingNotchedCard } from "@/components/ui/VikingNotchedCard";
import { VikingShieldBadge } from "@/components/ui/VikingShieldBadge";
import { StatusPill } from "@/components/ui/StatusPill";
import { mockIssues } from "@/lib/mockData";
import { Issue } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";

export default function SavedIssuesPage() {
  const { toast } = useToast();
  // Filter issues that are initially saved or have a status
  const [savedIssues, setSavedIssues] = useState<Issue[]>(
    mockIssues.filter((i) => i.savedStatus !== null)
  );
  const [activeTab, setActiveTab] = useState<"all" | "interested" | "attempted" | "completed" | "skipped">("all");

  const handleUpdateStatus = (id: string, newStatus: "interested" | "attempted" | "completed" | "skipped") => {
    setSavedIssues((prev) =>
      prev.map((i) => (i.id === id ? { ...i, savedStatus: newStatus } : i))
    );
    toast({
      title: "Status Updated",
      description: `Issue marked as ${newStatus.toUpperCase()}`,
      type: "success",
    });
  };

  const handleRemove = (id: string) => {
    setSavedIssues((prev) => prev.filter((i) => i.id !== id));
    toast({
      title: "Issue Removed",
      description: "Removed from your saved workspace collection.",
      type: "info",
    });
  };

  const filteredIssues = savedIssues.filter((i) => {
    if (activeTab === "all") return true;
    return i.savedStatus === activeTab;
  });

  const getStatusBadge = (status: string | null | undefined) => {
    switch (status) {
      case "interested":
        return <StatusPill label="INTERESTED" variant="warning" size="sm" />;
      case "attempted":
        return <StatusPill label="ATTEMPTED" variant="info" size="sm" />;
      case "completed":
        return <StatusPill label="COMPLETED" variant="success" size="sm" />;
      case "skipped":
        return <StatusPill label="SKIPPED" variant="neutral" size="sm" />;
      default:
        return <StatusPill label="TRACKED" variant="neutral" size="sm" />;
    }
  };

  return (
    <div className="flex-1 flex bg-viking-dark">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-viking-dark-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-viking-crimson inline-block" />
              <span className="font-mono text-xs text-viking-crimson uppercase tracking-widest font-bold">
                WORKSPACE // SAVED REPOSITORY TICKETS
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight flex items-center gap-3">
              <span>Saved Issues Tracker</span>
              <span className="px-2.5 py-0.5 bg-white/10 text-gray-300 font-mono text-sm border border-white/20">
                {savedIssues.length}
              </span>
            </h1>
            <p className="text-xs text-gray-400 font-mono">
              ORGANIZE YOUR CONTRIBUTION PIPELINE • TRACK IN-PROGRESS PRS • MONITOR TICKET LIFECYCLE
            </p>
          </div>

          <Link
            href="/discover"
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/20 text-white font-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-colors"
          >
            <span>Find More Issues</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Tab Filter Navigation (Viking Chamfered Tabs) */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4 font-mono text-xs">
          {[
            { id: "all", label: "All Saved", count: savedIssues.length },
            { id: "interested", label: "Interested", count: savedIssues.filter((i) => i.savedStatus === "interested").length },
            { id: "attempted", label: "Attempted", count: savedIssues.filter((i) => i.savedStatus === "attempted").length },
            { id: "completed", label: "Completed", count: savedIssues.filter((i) => i.savedStatus === "completed").length },
            { id: "skipped", label: "Skipped", count: savedIssues.filter((i) => i.savedStatus === "skipped").length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 border transition-all flex items-center gap-2 ${
                activeTab === tab.id
                  ? "bg-white/10 border-viking-crimson text-white font-bold"
                  : "bg-white/5 border-white/5 text-gray-400 hover:text-white hover:border-white/20"
              }`}
            >
              <span>{tab.label}</span>
              <span className="px-1.5 py-0.2 bg-black/40 text-[10px] text-gray-300">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Saved Issues List */}
        {filteredIssues.length === 0 ? (
          <VikingNotchedCard variant="dark" className="p-16 text-center space-y-4">
            <Bookmark className="w-10 h-10 text-gray-600 mx-auto" />
            <h4 className="font-mono text-base font-bold text-white uppercase">
              No Issues in this Category
            </h4>
            <p className="text-xs text-gray-400 font-mono max-w-sm mx-auto">
              Save issues from the Discover catalog or change the active filter tab above.
            </p>
            <Link
              href="/discover"
              className="inline-block px-5 py-2.5 bg-viking-crimson text-white font-mono text-xs font-bold uppercase tracking-wider shadow-lg"
            >
              Browse Recommendations
            </Link>
          </VikingNotchedCard>
        ) : (
          <div className="space-y-4">
            {filteredIssues.map((issue) => (
              <VikingNotchedCard
                key={issue.id}
                variant="dark"
                specTag={`${issue.matchScore}% MATCH`}
                className="p-6 space-y-4 hover:border-white/30 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Info */}
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <img
                        src={issue.ownerAvatar}
                        alt={issue.owner}
                        className="w-6 h-6 border border-white/20"
                      />
                      <span className="font-mono text-xs text-gray-300 font-bold">
                        {issue.repository}
                      </span>
                      <span className="text-gray-600 font-mono text-xs">•</span>
                      <span className="font-mono text-xs text-gray-500">
                        #{issue.issueNumber}
                      </span>
                      {getStatusBadge(issue.savedStatus)}
                      {issue.savedAt && (
                        <span className="text-[10px] font-mono text-gray-500">
                          Saved {issue.savedAt}
                        </span>
                      )}
                    </div>

                    <Link href={`/recommendations/${issue.id}`} className="block hover:text-viking-steel transition-colors">
                      <h3 className="font-bold text-base text-white leading-snug">
                        {issue.title}
                      </h3>
                    </Link>

                    <p className="text-xs text-gray-400 line-clamp-1 leading-relaxed">
                      {issue.summary}
                    </p>
                  </div>

                  {/* Right: Actions & Status Dropdown */}
                  <div className="flex flex-wrap items-center gap-3 lg:flex-shrink-0">
                    <div className="flex items-center gap-1.5 font-mono text-xs text-gray-400">
                      <span>STATUS:</span>
                      <select
                        value={issue.savedStatus || "interested"}
                        onChange={(e) => handleUpdateStatus(issue.id, e.target.value as any)}
                        className="bg-viking-dark border border-white/20 text-white px-2.5 py-1.5 font-mono text-xs focus:outline-none focus:border-viking-crimson cursor-pointer"
                      >
                        <option value="interested">Interested</option>
                        <option value="attempted">Attempted</option>
                        <option value="completed">Completed</option>
                        <option value="skipped">Skipped</option>
                      </select>
                    </div>

                    <Link
                      href={`/recommendations/${issue.id}`}
                      className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 border border-white/20 text-white font-mono text-xs uppercase"
                    >
                      Explain
                    </Link>

                    <a
                      href={issue.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white"
                      title="Open on GitHub"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <button
                      onClick={() => handleRemove(issue.id)}
                      className="p-2 border border-white/10 text-gray-400 hover:text-viking-crimson hover:border-viking-crimson/40 transition-colors"
                      title="Remove from saved"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Specs row */}
                <div className="pt-3 border-t border-white/5 flex flex-wrap items-center justify-between text-xs font-mono text-gray-400 gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-white">LANG: {issue.language}</span>
                    <span>•</span>
                    <span className="text-viking-amber">DIFFICULTY: {issue.difficulty}</span>
                    <span>•</span>
                    <span>EST: {issue.estimatedHours}</span>
                  </div>
                  <VikingShieldBadge score={issue.matchScore} size="sm" />
                </div>
              </VikingNotchedCard>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
