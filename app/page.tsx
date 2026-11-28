"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ArrowRight, 
  Github, 
  CheckCircle2, 
  Terminal, 
  Cpu, 
  Layers, 
  Sparkles, 
  ShieldAlert, 
  Target, 
  GitBranch, 
  Activity,
  Code2,
  Compass,
  Zap,
  BarChart2
} from "lucide-react";
import { VikingShieldBadge } from "@/components/ui/VikingShieldBadge";
import { VikingNotchedCard } from "@/components/ui/VikingNotchedCard";
import { StatusPill } from "@/components/ui/StatusPill";
import { TechnicalCrosshair } from "@/components/ui/TechnicalCrosshair";
import { Footer } from "@/components/layout/Footer";
import { mockIssues } from "@/lib/mockData";

export default function LandingPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("Please enter a GitHub username to analyze");
      return;
    }
    setError("");
    router.push(`/onboarding?user=${encodeURIComponent(username.trim())}`);
  };

  const handleQuickProfile = (name: string) => {
    setUsername(name);
    router.push(`/onboarding?user=${encodeURIComponent(name)}`);
  };

  const sampleIssue = mockIssues[0];

  return (
    <div className="flex-1 flex flex-col bg-viking-dark viking-grid-bg relative overflow-hidden">
      {/* Subtle blueprint crane/structural background element */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-viking-crimson/5 via-transparent to-transparent pointer-events-none" />

      {/* HERO SECTION */}
      <section className="relative pt-20 pb-24 md:pt-28 md:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Specification Top Pill */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2.5 h-3 viking-hazard-stripe" />
          <span className="font-mono text-xs uppercase tracking-widest text-viking-crimson font-bold">
            SPEC 01 // DEV_ISSUE_INTELLIGENCE
          </span>
          <span className="text-white/20 font-mono text-xs">•</span>
          <span className="font-mono text-xs uppercase tracking-wider text-gray-400">
            SYSTEM ONLINE
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Headlines & CTA */}
          <div className="lg:col-span-7 space-y-8">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-white leading-[1.05]">
              Find the <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-400">
                Open-Source Issues
              </span> <br />
              <span className="inline-flex items-center gap-3">
                <span className="text-viking-crimson">That Fit You.</span>
                <div className="h-4 w-12 sm:w-16 viking-hazard-stripe inline-block align-middle" />
              </span>
            </h1>

            <p className="text-base sm:text-lg text-gray-400 max-w-xl font-normal leading-relaxed">
              An explainable, skill-aware recommendation platform that analyzes your public repositories, detected technologies, and preferences to rank relevant open-source GitHub issues.
            </p>

            {/* Input Form with Viking styling */}
            <form onSubmit={handleStart} className="space-y-3 max-w-lg">
              <div className="relative flex flex-col sm:flex-row gap-2 p-1.5 bg-viking-dark-card border border-white/20 viking-chamfer-br shadow-2xl focus-within:border-viking-crimson transition-colors">
                <TechnicalCrosshair />
                <div className="relative flex-1 flex items-center pl-3">
                  <Github className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  <span className="text-gray-500 font-mono text-sm ml-2">github.com/</span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="your-username"
                    className="w-full bg-transparent px-1 py-2.5 text-white font-mono text-sm focus:outline-none placeholder:text-gray-600"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-viking-crimson hover:bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95"
                >
                  <span>Find My Matches</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {error && (
                <p className="text-xs font-mono text-viking-crimson flex items-center gap-1.5 pl-1">
                  <span className="w-1.5 h-1.5 bg-viking-crimson" />
                  {error}
                </p>
              )}

              {/* Quick Profile presets */}
              <div className="flex items-center gap-2 pt-1 font-mono text-[11px] text-gray-500">
                <span>Or explore with:</span>
                {["viking-dev", "shadcn", "gaearon"].map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => handleQuickProfile(name)}
                    className="px-2 py-0.5 bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:border-white/30 transition-colors"
                  >
                    @{name}
                  </button>
                ))}
              </div>
            </form>

            {/* Secondary CTA & System Stats */}
            <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-white/10">
              <a
                href="#how-it-works"
                className="font-mono text-xs text-gray-400 hover:text-white flex items-center gap-1.5 tracking-wider uppercase transition-colors"
              >
                <span>Explore How It Works</span>
                <span className="text-viking-crimson">↓</span>
              </a>

              <div className="flex items-center gap-4 text-xs font-mono text-gray-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  PUBLIC GITHUB DATA
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-viking-amber" />
                  WEIGHTED MATCHING
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Preview Card with VIKING KRAN aesthetic */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md">
              {/* Technical Badge Header */}
              <div className="flex items-center justify-between pb-2 text-[10px] font-mono text-gray-400">
                <span className="flex items-center gap-1">
                  <span className="w-1 h-3 bg-viking-crimson inline-block" />
                  ILLUSTRATIVE MATCH PREVIEW
                </span>
                <span>SAMPLE DATA</span>
              </div>

              {/* High-Fidelity Match Card */}
              <VikingNotchedCard variant="dark" specTag="DEMO ONLY" className="p-6 space-y-5 border-white/20 bg-viking-dark-card/90">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={sampleIssue.ownerAvatar}
                      alt={sampleIssue.owner}
                      className="w-7 h-7 border border-white/20"
                    />
                    <span className="font-mono text-xs text-gray-400 tracking-wider">
                      {sampleIssue.repository}
                    </span>
                  </div>
                  <VikingShieldBadge score={sampleIssue.matchScore} size="sm" />
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-base text-white leading-snug">
                    {sampleIssue.title}
                  </h3>
                  <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                    {sampleIssue.summary}
                  </p>
                </div>

                {/* Compatibility Breakdown Bars */}
                <div className="p-3 bg-white/[0.02] border border-white/5 space-y-2 font-mono text-[10px]">
                  <div className="flex justify-between items-center text-gray-300">
                    <span>SKILL OVERLAP:</span>
                    <span className="text-emerald-400 font-bold">99%</span>
                  </div>
                  <div className="w-full bg-white/10 h-1 rounded-none overflow-hidden">
                    <div className="bg-emerald-400 h-full w-[99%]" />
                  </div>

                  <div className="flex justify-between items-center text-gray-300 pt-1">
                    <span>DIFFICULTY ALIGNMENT:</span>
                    <span className="text-viking-amber font-bold">100%</span>
                  </div>
                  <div className="w-full bg-white/10 h-1 rounded-none overflow-hidden">
                    <div className="bg-viking-amber h-full w-full" />
                  </div>
                </div>

                {/* Specification Table (Inspired by VIKING KRAN technical tables) */}
                <div className="space-y-1.5 pt-2 border-t border-white/5 font-mono text-[11px]">
                  <div className="flex justify-between py-0.5 border-b border-dotted border-white/10 text-gray-400">
                    <span>PRIMARY LANGUAGE</span>
                    <span className="text-white font-medium">{sampleIssue.language}</span>
                  </div>
                  <div className="flex justify-between py-0.5 border-b border-dotted border-white/10 text-gray-400">
                    <span>DIFFICULTY</span>
                    <span className="text-viking-amber font-medium">{sampleIssue.difficulty}</span>
                  </div>
                  <div className="flex justify-between py-0.5 border-b border-dotted border-white/10 text-gray-400">
                    <span>ESTIMATED TIME</span>
                    <span className="text-gray-300">{sampleIssue.estimatedHours}</span>
                  </div>
                  <div className="flex justify-between py-0.5 text-gray-400">
                    <span>ASSIGNMENT STATUS</span>
                    <span className="text-emerald-400">SAMPLE STATUS</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <Link
                    href={`/recommendations/${sampleIssue.id}`}
                    className="w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-center font-mono text-xs text-white uppercase tracking-wider font-semibold transition-colors"
                  >
                    View Recommendation Explanation →
                  </Link>
                </div>
              </VikingNotchedCard>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-24 border-t border-viking-dark-border bg-viking-dark/90 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-viking-crimson inline-block" />
              <span className="font-mono text-xs text-viking-crimson uppercase tracking-widest font-bold">
                STAGE 02 // METHODOLOGY
              </span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black uppercase text-white tracking-tight">
              Architected for Developer Compatibility.
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              Standard GitHub searches return unranked issues. OpenSource Matchmaker combines public repository evidence, issue text, and your preferences to rank relevant opportunities without promising contribution outcomes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <VikingNotchedCard variant="dark" specTag="PHASE 01" className="p-8 space-y-4">
              <div className="font-mono text-3xl font-black text-viking-crimson">
                01 //
              </div>
              <h3 className="font-mono text-base font-bold text-white uppercase tracking-wide">
                Public Profile & Skill Signals
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                We analyze public repository languages, descriptions, topics, and available README content to identify technology signals. These signals are evidence, not proof of proficiency.
              </p>
              <div className="pt-4 flex flex-wrap gap-1.5 font-mono text-[10px]">
                <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-gray-300">README Metadata</span>
                <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-gray-300">Public Commit Sample</span>
                <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-gray-300">Language Breakdown</span>
              </div>
            </VikingNotchedCard>

            {/* Step 2 */}
            <VikingNotchedCard variant="dark" specTag="PHASE 02" className="p-8 space-y-4">
              <div className="font-mono text-3xl font-black text-viking-amber">
                02 //
              </div>
              <h3 className="font-mono text-base font-bold text-white uppercase tracking-wide">
                Repository & Issue Health Scan
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Issues are checked for current state, labels, assignees, update timestamps, comments, and description quality. Potentially stale issues are flagged for maintainer verification.
              </p>
              <div className="pt-4 flex flex-wrap gap-1.5 font-mono text-[10px]">
                <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-gray-300">Maintainer SLA</span>
                <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-gray-300">Collision Detection</span>
                <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-gray-300">Friction Scoring</span>
              </div>
            </VikingNotchedCard>

            {/* Step 3 */}
            <VikingNotchedCard variant="dark" specTag="PHASE 03" className="p-8 space-y-4">
              <div className="font-mono text-3xl font-black text-emerald-400">
                03 //
              </div>
              <h3 className="font-mono text-base font-bold text-white uppercase tracking-wide">
                Explainable Matching Engine
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Every recommended issue comes with transparent justifications: skills you already have, skills you may need to learn, potential roadblocks, and recommended documentation.
              </p>
              <div className="pt-4 flex flex-wrap gap-1.5 font-mono text-[10px]">
                <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-gray-300">Skill Gaps</span>
                <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-gray-300">Estimated Effort</span>
                <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-gray-300">Curated Docs</span>
              </div>
            </VikingNotchedCard>
          </div>
        </div>
      </section>

      {/* METRIC HIGHLIGHTS (VIKING KRAN INSPIRATION) */}
      <section className="py-20 border-t border-viking-dark-border bg-viking-dark-card/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="p-6 bg-viking-dark border border-white/10 viking-chamfer-br space-y-2">
              <span className="font-mono text-[10px] text-gray-500 uppercase">PROFILE SCAN SCOPE</span>
              <div className="text-3xl sm:text-4xl font-mono font-black text-white">≤ 10</div>
              <p className="text-[11px] text-gray-400 font-mono">Bounded public repository scan</p>
            </div>

            <div className="p-6 bg-viking-dark border border-white/10 viking-chamfer-br space-y-2">
              <span className="font-mono text-[10px] text-gray-500 uppercase">ISSUE SOURCE</span>
              <div className="text-3xl sm:text-4xl font-mono font-black text-viking-crimson">GitHub REST</div>
              <p className="text-[11px] text-gray-400 font-mono">Current issue metadata</p>
            </div>

            <div className="p-6 bg-viking-dark border border-white/10 viking-chamfer-br space-y-2">
              <span className="font-mono text-[10px] text-gray-500 uppercase">RANKING METHOD</span>
              <div className="text-3xl sm:text-4xl font-mono font-black text-emerald-400">6 signals</div>
              <p className="text-[11px] text-gray-400 font-mono">Configurable weighted relevance</p>
            </div>

            <div className="p-6 bg-viking-dark border border-white/10 viking-chamfer-br space-y-2">
              <span className="font-mono text-[10px] text-gray-500 uppercase">FEEDBACK SIGNALS</span>
              <div className="text-3xl sm:text-4xl font-mono font-black text-viking-amber">9 types</div>
              <p className="text-[11px] text-gray-400 font-mono">Explicit user preference feedback</p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}
