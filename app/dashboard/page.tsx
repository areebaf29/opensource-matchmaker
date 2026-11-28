"use client";

import React from "react";
import Link from "next/link";
import { 
  GitPullRequest, 
  Compass, 
  BarChart3, 
  Bookmark, 
  ShieldCheck, 
  Sparkles, 
  ArrowUpRight, 
  Activity, 
  TrendingUp, 
  Layers, 
  AlertTriangle,
  Github,
  Clock,
  ArrowRight
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { VikingNotchedCard } from "@/components/ui/VikingNotchedCard";
import { VikingShieldBadge } from "@/components/ui/VikingShieldBadge";
import { StatusPill } from "@/components/ui/StatusPill";
import { TechnicalCrosshair } from "@/components/ui/TechnicalCrosshair";
import { LanguageDistributionChart } from "@/components/charts/LanguageDistributionChart";
import { ContributionTimelineChart } from "@/components/charts/ContributionTimelineChart";
import { mockDeveloperProfile, mockIssues, mockSkillGaps, mockContributionHistory } from "@/lib/mockData";
import { useToast } from "@/components/ui/Toast";

export default function DashboardPage() {
  const { toast } = useToast();
  const profile = mockDeveloperProfile;
  const topRecommendations = mockIssues.slice(0, 3);

  const handleQuickAction = (action: string) => {
    toast({
      title: "Scanner Refreshed",
      description: `Telemetry scan updated: ${action}`,
      type: "info",
    });
  };

  return (
    <div className="flex-1 flex bg-viking-dark">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Top Header & Quick Profile Info */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-viking-dark-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-viking-crimson inline-block" />
              <span className="font-mono text-xs text-viking-crimson uppercase tracking-widest font-bold">
                COMMAND // OVERVIEW
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight">
              Developer Intelligence Dashboard
            </h1>
            <p className="text-xs text-gray-400 font-mono">
              TELEMETRY SYNCED FOR @{profile.username} • 18 MINUTES AGO
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/discover"
              className="px-4 py-2 bg-viking-crimson hover:bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-md"
            >
              <Compass className="w-4 h-4" />
              <span>Explore All Issues</span>
            </Link>
          </div>
        </div>

        {/* 6 MANDATORY KPI CARDS (Architectural VIKING KRAN layout) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {/* KPI 1: Developer Skill Score */}
          <VikingNotchedCard variant="dark" specTag="KPI 01" className="p-4 space-y-2 lg:col-span-1">
            <span className="font-mono text-[9px] text-gray-500 uppercase tracking-widest block">
              SKILL SCORE
            </span>
            <div className="text-3xl font-mono font-black text-white flex items-baseline gap-1">
              {profile.skillScore}
              <span className="text-xs font-mono text-emerald-400 font-normal">/100</span>
            </div>
            <p className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Top 4% Globally
            </p>
          </VikingNotchedCard>

          {/* KPI 2: Recommended Issues */}
          <VikingNotchedCard variant="dark" specTag="KPI 02" className="p-4 space-y-2 lg:col-span-1">
            <span className="font-mono text-[9px] text-gray-500 uppercase tracking-widest block">
              RECOMMENDED
            </span>
            <div className="text-3xl font-mono font-black text-viking-crimson">
              42
            </div>
            <p className="text-[10px] font-mono text-gray-400">
              Active matched tickets
            </p>
          </VikingNotchedCard>

          {/* KPI 3: Strong Matches */}
          <VikingNotchedCard variant="dark" specTag="KPI 03" className="p-4 space-y-2 lg:col-span-1">
            <span className="font-mono text-[9px] text-gray-500 uppercase tracking-widest block">
              STRONG MATCHES
            </span>
            <div className="text-3xl font-mono font-black text-emerald-400">
              12
            </div>
            <p className="text-[10px] font-mono text-emerald-400/80">
              &gt; 90% skill compatibility
            </p>
          </VikingNotchedCard>

          {/* KPI 4: Active Technologies */}
          <VikingNotchedCard variant="dark" specTag="KPI 04" className="p-4 space-y-2 lg:col-span-1">
            <span className="font-mono text-[9px] text-gray-500 uppercase tracking-widest block">
              ACTIVE STACKS
            </span>
            <div className="text-3xl font-mono font-black text-viking-steel">
              {profile.technologies.length}
            </div>
            <p className="text-[10px] font-mono text-gray-400">
              Verified in commits
            </p>
          </VikingNotchedCard>

          {/* KPI 5: Saved Issues */}
          <VikingNotchedCard variant="dark" specTag="KPI 05" className="p-4 space-y-2 lg:col-span-1">
            <span className="font-mono text-[9px] text-gray-500 uppercase tracking-widest block">
              SAVED ISSUES
            </span>
            <div className="text-3xl font-mono font-black text-viking-amber">
              {profile.totalSaved}
            </div>
            <p className="text-[10px] font-mono text-gray-400">
              {profile.totalAttempted} in active progress
            </p>
          </VikingNotchedCard>

          {/* KPI 6: Contribution Activity */}
          <VikingNotchedCard variant="dark" specTag="KPI 06" className="p-4 space-y-2 lg:col-span-1">
            <span className="font-mono text-[9px] text-gray-500 uppercase tracking-widest block">
              STREAK VELOCITY
            </span>
            <div className="text-3xl font-mono font-black text-white">
              {profile.contributionStreakDays}d
            </div>
            <p className="text-[10px] font-mono text-emerald-400">
              +34% vs last month
            </p>
          </VikingNotchedCard>
        </div>

        {/* MIDDLE SECTION: Top Recommendations + Visualizations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column (7 cols): Recommended Issue Previews */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-3 bg-viking-crimson inline-block" />
                <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                  Top Recommended Issues For You
                </h3>
              </div>
              <Link
                href="/discover"
                className="font-mono text-xs text-viking-crimson hover:underline flex items-center gap-1"
              >
                <span>View all 42</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {topRecommendations.map((issue) => (
                <VikingNotchedCard
                  key={issue.id}
                  variant="dark"
                  specTag={`${issue.matchScore}% MATCH`}
                  className="p-5 space-y-3 hover:border-white/30 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={issue.ownerAvatar}
                        alt={issue.owner}
                        className="w-6 h-6 border border-white/20"
                      />
                      <span className="font-mono text-xs text-gray-400">
                        {issue.repository}
                      </span>
                      <span className="text-gray-600 font-mono text-xs">•</span>
                      <span className="font-mono text-xs text-gray-500">
                        #{issue.issueNumber}
                      </span>
                    </div>
                    <VikingShieldBadge score={issue.matchScore} size="sm" />
                  </div>

                  <Link href={`/recommendations/${issue.id}`} className="block group-hover:text-viking-steel transition-colors">
                    <h4 className="font-bold text-sm text-white leading-snug">
                      {issue.title}
                    </h4>
                  </Link>

                  <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                    {issue.summary}
                  </p>

                  <div className="pt-2 border-t border-white/5 flex flex-wrap items-center justify-between text-xs font-mono gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-gray-300 text-[10px]">
                        {issue.language}
                      </span>
                      <span className="px-2 py-0.5 bg-viking-amber/10 border border-viking-amber/30 text-viking-amber text-[10px]">
                        {issue.difficulty}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        Est: {issue.estimatedHours}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Link
                        href={`/recommendations/${issue.id}`}
                        className="font-mono text-xs text-viking-crimson hover:text-red-400 font-semibold flex items-center gap-1"
                      >
                        Explain Match →
                      </Link>
                    </div>
                  </div>
                </VikingNotchedCard>
              ))}
            </div>
          </div>

          {/* Right Column (5 cols): Developer Profile & Skill Insights */}
          <div className="lg:col-span-5 space-y-6">
            {/* Developer Language Distribution */}
            <VikingNotchedCard variant="dark" specTag="TELEMETRY // CODE" className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                  Language Distribution
                </h3>
                <span className="text-[10px] font-mono text-gray-500">AST METRICS</span>
              </div>
              <LanguageDistributionChart data={profile.primaryLanguages} />
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5 text-[11px] font-mono">
                {profile.primaryLanguages.map((l) => (
                  <div key={l.name} className="flex justify-between items-center text-gray-400">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-none" style={{ backgroundColor: l.color }} />
                      {l.name}
                    </span>
                    <span className="text-white font-medium">{l.percentage}%</span>
                  </div>
                ))}
              </div>
            </VikingNotchedCard>

            {/* Skill Gap Insights */}
            <VikingNotchedCard variant="dark" specTag="GAP ANALYSIS" className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-viking-amber" />
                  High-Impact Skill Gaps
                </h3>
                <span className="text-[10px] font-mono text-viking-amber">OPPORTUNITIES</span>
              </div>
              <div className="space-y-3 font-mono text-xs">
                {mockSkillGaps.slice(0, 2).map((gap) => (
                  <div key={gap.technology} className="p-3 bg-white/[0.02] border border-white/5 space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white">{gap.technology}</span>
                      <span className="text-[10px] text-viking-crimson">+{gap.impactScore}% match potential</span>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      {gap.recommendedAction}
                    </p>
                  </div>
                ))}
              </div>
            </VikingNotchedCard>
          </div>
        </div>

        {/* BOTTOM SECTION: Contribution Activity History */}
        <VikingNotchedCard variant="dark" specTag="VELOCITY // 6 MONTHS" className="p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                Contribution Velocity & Pull Request Merges
              </h3>
              <p className="text-[11px] font-mono text-gray-500">
                Tracked across public GitHub repositories
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-gray-400">
                <span className="w-2 h-2 bg-viking-crimson inline-block" /> Commits
              </span>
              <span className="flex items-center gap-1.5 text-gray-400">
                <span className="w-2 h-2 bg-viking-steel inline-block" /> Merged PRs
              </span>
            </div>
          </div>
          <ContributionTimelineChart data={mockContributionHistory} />
        </VikingNotchedCard>
      </main>
    </div>
  );
}
