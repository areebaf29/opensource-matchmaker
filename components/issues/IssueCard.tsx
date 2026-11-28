"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Bookmark, 
  ExternalLink, 
  Clock, 
  ShieldAlert, 
  User, 
  ArrowRight,
  Sparkles,
  GitPullRequest
} from "lucide-react";
import { Issue } from "@/lib/types";
import { VikingNotchedCard } from "@/components/ui/VikingNotchedCard";
import { VikingShieldBadge } from "@/components/ui/VikingShieldBadge";
import { StatusPill } from "@/components/ui/StatusPill";
import { useToast } from "@/components/ui/Toast";

interface IssueCardProps {
  issue: Issue;
  onSaveToggle?: (id: string, saved: boolean) => void;
  isSaved?: boolean;
}

export const IssueCard: React.FC<IssueCardProps> = ({
  issue,
  onSaveToggle,
  isSaved = false,
}) => {
  const { toast } = useToast();
  const [saved, setSaved] = useState(isSaved || issue.savedStatus !== null);

  React.useEffect(() => {
    setSaved(isSaved || issue.savedStatus !== null);
  }, [isSaved, issue.savedStatus]);

  const handleToggleSave = () => {
    const nextSaved = !saved;
    setSaved(nextSaved);
    if (onSaveToggle) {
      onSaveToggle(issue.id, nextSaved);
    }
    toast({
      title: nextSaved ? "Issue Saved to Workspace" : "Issue Removed from Saved",
      description: `${issue.repository} #${issue.issueNumber} ${nextSaved ? "is now tracked" : "was removed"}`,
      type: nextSaved ? "success" : "info",
    });
  };

  return (
    <VikingNotchedCard
      variant="dark"
      specTag={`${issue.matchScore}% MATCH`}
      className="p-5 flex flex-col justify-between hover:border-white/30 transition-all group"
    >
      <div className="space-y-4">
        {/* Top: Repo & Badges */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={issue.ownerAvatar}
              alt={issue.owner}
              className="w-6 h-6 border border-white/20 flex-shrink-0"
            />
            <span className="font-mono text-xs text-gray-400 truncate">
              {issue.repository}
            </span>
            <span className="text-gray-600 font-mono text-xs">•</span>
            <span className="font-mono text-xs text-gray-500 flex-shrink-0">
              #{issue.issueNumber}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={handleToggleSave}
              title={saved ? "Remove from saved" : "Save issue"}
              className={`p-1.5 border transition-colors ${
                saved
                  ? "bg-viking-amber/20 border-viking-amber text-viking-amber"
                  : "bg-white/5 border-white/10 text-gray-400 hover:text-white hover:border-white/20"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={saved ? "currentColor" : "none"} />
            </button>
            <VikingShieldBadge score={issue.matchScore} size="sm" />
          </div>
        </div>

        {/* Title & Summary */}
        <div className="space-y-2">
          <Link
            href={`/recommendations/${issue.id}`}
            className="block text-white hover:text-viking-steel transition-colors"
          >
            <h4 className="font-bold text-sm leading-snug line-clamp-2">
              {issue.title}
            </h4>
          </Link>
          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
            {issue.summary}
          </p>
        </div>

        {/* Assignee / Collision Warning */}
        {issue.isAssigned && (
          <div className="p-2 bg-viking-amber/10 border border-viking-amber/30 flex items-center gap-2 text-[10px] font-mono text-viking-amber">
            <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Assigned to @{issue.assignedTo || "collaborator"}. Verify with maintainers before starting.</span>
          </div>
        )}
        {issue.availability === "potentially_stale" && (
          <div className="p-2 bg-viking-amber/10 border border-viking-amber/30 flex items-center gap-2 text-[10px] font-mono text-viking-amber">
            <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Potentially stale: check recent maintainer activity before investing time.</span>
          </div>
        )}

        {/* Labels */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {issue.labels.map((lbl) => (
            <span
              key={lbl.name}
              className="px-2 py-0.5 bg-white/5 border border-white/10 text-gray-300 font-mono text-[9px]"
            >
              #{lbl.name}
            </span>
          ))}
        </div>

        {/* Specifications Matrix (VIKING KRAN aesthetic: dotted line specs) */}
        <div className="space-y-1 pt-2 border-t border-white/5 font-mono text-[11px]">
          <div className="flex justify-between py-0.5 border-b border-dotted border-white/10 text-gray-400">
            <span>LANGUAGE</span>
            <span className="text-white font-medium">{issue.language}</span>
          </div>
          <div className="flex justify-between py-0.5 border-b border-dotted border-white/10 text-gray-400">
            <span>DIFFICULTY</span>
            <span className="text-viking-amber font-medium">{issue.difficulty}</span>
          </div>
          <div className="flex justify-between py-0.5 border-b border-dotted border-white/10 text-gray-400">
            <span>ESTIMATED EFFORT</span>
            <span className="text-gray-300">{issue.estimatedHours}</span>
          </div>
          <div className="flex justify-between py-0.5 border-b border-dotted border-white/10 text-gray-400">
            <span>LAST ACTIVITY</span>
            <span className="text-gray-400">{issue.lastActivity}</span>
          </div>
          <div className="flex justify-between py-0.5 text-gray-400">
            <span>STATUS</span>
            <span className={issue.isAssigned || issue.availability === "potentially_stale" ? "text-viking-amber" : "text-emerald-400 font-medium"}>
              {issue.isAssigned ? "ASSIGNED" : issue.availability === "potentially_stale" ? "POTENTIALLY STALE" : "UNASSIGNED (VERIFY)"}
            </span>
          </div>
        </div>
      </div>

      {/* Card Action Footer */}
      <div className="pt-4 mt-3 border-t border-white/10 flex items-center justify-between gap-3">
        <a
          href={issue.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-colors"
          title="Open on GitHub"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>

        <Link
          href={`/recommendations/${issue.id}`}
          className="flex-1 py-2 bg-viking-crimson hover:bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-wider text-center flex items-center justify-center gap-1.5 transition-all shadow-md"
        >
          <span>Explain Match</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </VikingNotchedCard>
  );
};
