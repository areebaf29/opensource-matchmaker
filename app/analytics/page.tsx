"use client";

import React from "react";
import { 
  BarChart3, 
  TrendingUp, 
  Cpu, 
  Layers, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles,
  Zap,
  Code2,
  GitBranch,
  ShieldAlert
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { VikingNotchedCard } from "@/components/ui/VikingNotchedCard";
import { LanguageDistributionChart } from "@/components/charts/LanguageDistributionChart";
import { ContributionTimelineChart } from "@/components/charts/ContributionTimelineChart";
import { mockDeveloperProfile, mockContributionHistory, mockSkillGaps } from "@/lib/mockData";

export default function AnalyticsPage() {
  const profile = mockDeveloperProfile;

  return (
    <div className="flex-1 flex bg-viking-dark">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="pb-6 border-b border-viking-dark-border space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-viking-crimson inline-block" />
            <span className="font-mono text-xs text-viking-crimson uppercase tracking-widest font-bold">
              METRICS // SKILL INTELLIGENCE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight">
            Developer Skill Analytics & Gap Detection
          </h1>
          <p className="text-xs text-gray-400 font-mono">
            HISTORICAL COMMIT PROFILES • REPOSITORY DENSITY • GROWTH RECOMMENDATIONS
          </p>
        </div>

        {/* TOP ANALYTICS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Language Distribution (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            <VikingNotchedCard variant="dark" specTag="LANGUAGE TELEMETRY" className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                    Language Volume & AST Depth
                  </h3>
                  <p className="text-[11px] font-mono text-gray-500">
                    Calculated from 14,200+ modified lines across 42 repos
                  </p>
                </div>
                <span className="font-mono text-xs text-emerald-400 font-bold">94.2 SCORE</span>
              </div>

              <LanguageDistributionChart data={profile.primaryLanguages} />

              <div className="space-y-2 pt-3 border-t border-white/5 font-mono text-xs">
                {profile.primaryLanguages.map((lang) => (
                  <div key={lang.name} className="flex justify-between items-center text-gray-400 p-2 bg-white/[0.02]">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-none" style={{ backgroundColor: lang.color }} />
                      <span className="text-white font-medium">{lang.name}</span>
                    </span>
                    <span className="text-gray-300">{lang.percentage}% volume</span>
                  </div>
                ))}
              </div>
            </VikingNotchedCard>
          </div>

          {/* Right: Detected Skill Proficiencies (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            <VikingNotchedCard variant="dark" specTag="PROFICIENCY METRICS" className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                    Detected Core Competencies
                  </h3>
                  <p className="text-[11px] font-mono text-gray-500">
                    Extracted via commit syntax & PR review participation
                  </p>
                </div>
                <span className="font-mono text-xs text-viking-steel">CONFIDENCE</span>
              </div>

              <div className="space-y-3 font-mono text-xs">
                {profile.detectedSkills.map((sk) => (
                  <div key={sk.name} className="p-3 bg-white/[0.02] border border-white/5 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white">{sk.name}</span>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] px-1.5 py-0.2 border ${
                          sk.level === "Proficient" ? "text-emerald-400 border-emerald-500/30 bg-emerald-950/20" :
                          sk.level === "Familiar" ? "text-viking-amber border-viking-amber/30 bg-amber-950/20" :
                          "text-viking-steel border-viking-steel/30 bg-sky-950/20"
                        }`}>
                          {sk.level}
                        </span>
                        <span className="text-gray-400 font-bold">{sk.confidence}%</span>
                      </div>
                    </div>
                    <div className="w-full bg-white/10 h-1.5 overflow-hidden">
                      <div
                        className={`h-full ${
                          sk.level === "Proficient" ? "bg-emerald-400" :
                          sk.level === "Familiar" ? "bg-viking-amber" : "bg-viking-steel"
                        }`}
                        style={{ width: `${sk.confidence}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </VikingNotchedCard>
          </div>
        </div>

        {/* MIDDLE: 6-Month Velocity History */}
        <VikingNotchedCard variant="dark" specTag="VELOCITY // TELEMETRY" className="p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                Monthly Contribution Activity & Merged Pull Requests
              </h3>
              <p className="text-[11px] font-mono text-gray-500">
                Tracking consistent contribution velocity across open-source ecosystems
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-gray-300">
                <span className="w-2.5 h-2.5 bg-viking-crimson inline-block" /> Commits
              </span>
              <span className="flex items-center gap-1.5 text-gray-300">
                <span className="w-2.5 h-2.5 bg-viking-steel inline-block" /> Merged PRs
              </span>
            </div>
          </div>
          <ContributionTimelineChart data={mockContributionHistory} />
        </VikingNotchedCard>

        {/* BOTTOM: Skill Gap Analysis & Recommendations */}
        <VikingNotchedCard variant="dark" specTag="GAP RADAR" className="p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-viking-amber" />
              Strategic Skill Gaps & Recommended Technologies to Learn
            </h3>
            <p className="text-xs text-gray-400 font-mono">
              Technologies frequently appearing in high-affinity open-source issues that you are close to mastering
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {mockSkillGaps.map((gap) => (
              <div key={gap.technology} className="p-5 bg-white/[0.02] border border-white/10 space-y-3 font-mono">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">{gap.technology}</span>
                  <span className="px-1.5 py-0.5 bg-viking-crimson/20 border border-viking-crimson text-viking-crimson text-[10px]">
                    +{gap.impactScore}% FIT
                  </span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {gap.recommendedAction}
                </p>
                <div className="pt-2 border-t border-white/5 flex justify-between text-[11px] text-gray-500">
                  <span>ELIGIBLE REPOS</span>
                  <span className="text-white font-bold">{gap.matchingReposCount} Repositories</span>
                </div>
              </div>
            ))}
          </div>
        </VikingNotchedCard>
      </main>
    </div>
  );
}
