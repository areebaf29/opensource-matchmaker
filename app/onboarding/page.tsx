"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  Github, 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  Clock, 
  Layers, 
  Code2, 
  Target, 
  Sparkles,
  ShieldCheck,
  Cpu
} from "lucide-react";
import { VikingNotchedCard } from "@/components/ui/VikingNotchedCard";
import { TechnicalCrosshair } from "@/components/ui/TechnicalCrosshair";
import { StatusPill } from "@/components/ui/StatusPill";
import { useToast } from "@/components/ui/Toast";
import { DifficultyLevel } from "@/lib/types";
import { analyzeProfile, updateSkills } from "@/lib/api";

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("viking-dev");
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanError, setScanError] = useState("");
  const [detectedSkills, setDetectedSkills] = useState<string[]>([]);

  // Form selections
  const [languages, setLanguages] = useState<string[]>(["TypeScript", "Rust", "Go"]);
  const [technologies, setTechnologies] = useState<string[]>(["React", "Next.js", "Node.js", "Docker", "PostgreSQL", "Tokio"]);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("Intermediate");
  const [contributionAreas, setContributionAreas] = useState<string[]>([
    "Performance Optimization",
    "Developer Experience",
    "Bug Fixes"
  ]);
  const [repoTypes, setRepoTypes] = useState<string[]>(["Infrastructure", "Developer Tools", "Web Frameworks"]);
  const [labels, setLabels] = useState<string[]>(["good first issue", "help wanted", "performance"]);
  const [availabilityHours, setAvailabilityHours] = useState(8);

  useEffect(() => {
    const userParam = searchParams.get("user");
    if (userParam) {
      setUsername(userParam);
    }
  }, [searchParams]);

  // Fetch the real public GitHub profile and repository evidence.
  const handleStartScan = async () => {
    if (!username.trim()) {
      setScanError("Enter a GitHub username before starting the analysis.");
      return;
    }
    setIsScanning(true);
    setScanProgress(10);
    setScanError("");
    try {
      const profile = await analyzeProfile({ username: username.trim() });
      const skills = (profile.skills || []).map((skill) => skill.name);
      setDetectedSkills(skills);
      const normalized = new Set(skills.map((skill) => skill.toLowerCase()));
      const foundLanguages = availableLanguages.filter((item) => normalized.has(item.toLowerCase()));
      const foundTechnologies = availableTechnologies.filter((item) => normalized.has(item.toLowerCase()));
      if (foundLanguages.length) setLanguages(foundLanguages);
      if (foundTechnologies.length) setTechnologies(foundTechnologies);
      setScanProgress(100);
      setStep(2);
      toast({
        title: "Public Repository Analysis Complete",
        description: `Analyzed ${profile.repositories_analyzed} public repositories for @${username}.`,
        type: "success",
      });
    } catch (error) {
      setScanError(error instanceof Error ? error.message : "GitHub profile analysis failed.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleToggle = (item: string, list: string[], setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    if (list.includes(item)) {
      setter(list.filter((x) => x !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleFinish = async () => {
    try {
      const profile = await analyzeProfile({
        username: username.trim(),
        self_declared_skills: [...languages, ...technologies],
        preferred_difficulty: difficulty.toLowerCase() as "beginner" | "intermediate" | "advanced",
        preferred_languages: languages,
        interests: [...contributionAreas, ...repoTypes, ...labels],
      });
      await updateSkills(username.trim(), [...languages, ...technologies]);
      window.localStorage.setItem("matchmaker.username", username.trim());
      window.localStorage.setItem("matchmaker.profile", JSON.stringify(profile));
      window.localStorage.setItem("matchmaker.availabilityHours", String(availabilityHours));
      toast({
        title: "Profile Saved",
        description: "Your verified skills and recommendation preferences are ready.",
        type: "success",
      });
      router.push("/discover");
    } catch (error) {
      toast({
        title: "Profile Could Not Be Saved",
        description: error instanceof Error ? error.message : "The backend request failed.",
        type: "error",
      });
    }
  };

  const availableLanguages = ["TypeScript", "JavaScript", "Rust", "Go", "Python", "C++", "Java", "Ruby", "Swift", "Kotlin"];
  const availableTechnologies = ["React", "Next.js", "Vue", "Node.js", "FastAPI", "Docker", "Kubernetes", "PostgreSQL", "Tokio", "GraphQL", "TailwindCSS", "Redis"];
  const availableAreas = ["Bug Fixes", "Performance Optimization", "Documentation", "Developer Experience", "New Features", "Security Hardening", "CLI Tooling"];
  const availableRepoTypes = ["Web Frameworks", "Developer Tools", "Infrastructure", "Libraries & SDKs", "Databases", "AI/ML Kernels"];
  const availableLabels = ["good first issue", "help wanted", "beginner-friendly", "performance", "dx", "bug", "enhancement"];

  return (
    <div className="flex-1 bg-viking-dark viking-grid-bg py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center">
      <div className="max-w-3xl w-full space-y-8">
        {/* Onboarding Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-viking-crimson font-bold">
            <div className="w-2.5 h-3 viking-hazard-stripe" />
            <span>DEVELOPER PROFILING WIZARD</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
            Calibrate Your Recommendation Engine
          </h1>
          <p className="text-sm text-gray-400 font-mono">
            STEP 0{step} OF 04 // {
              step === 1 ? "GITHUB TELEMETRY INGESTION" :
              step === 2 ? "LANGUAGE & TECH STACK VERIFICATION" :
              step === 3 ? "CONTRIBUTION PREFERENCES & DIFFICULTY" :
              "AVAILABILITY & FINAL CALIBRATION"
            }
          </p>
        </div>

        {/* Step Progress Bar */}
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1.5 transition-all ${
                s <= step ? "bg-viking-crimson" : "bg-white/10"
              }`}
            />
          ))}
        </div>

        {/* STEP 1: GITHUB SCAN */}
        {step === 1 && (
          <VikingNotchedCard variant="dark" specTag="SCAN // TELEMETRY" className="p-8 space-y-6">
            <div className="space-y-2">
              <h3 className="font-mono text-lg font-bold text-white uppercase tracking-wider">
                1. Connect Your GitHub Identity
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Enter your GitHub handle. We will inspect public repository metadata, language breakdowns, available README content, and a bounded sample of public authored commits.
              </p>
            </div>

            <div className="space-y-4">
              <label className="block font-mono text-xs text-gray-300 uppercase">
                GitHub Handle
              </label>
              <div className="relative flex items-center bg-white/5 border border-white/20 px-3 py-3 focus-within:border-viking-crimson transition-colors">
                <Github className="w-5 h-5 text-gray-400 mr-2" />
                <span className="font-mono text-sm text-gray-500 mr-1">github.com/</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-transparent w-full text-white font-mono text-sm focus:outline-none"
                  placeholder="username"
                  disabled={isScanning}
                />
              </div>

              {isScanning && (
                <div className="space-y-2 p-4 bg-white/[0.02] border border-white/10 font-mono text-xs">
                  <div className="flex justify-between text-gray-400">
                    <span className="flex items-center gap-2">
                      <Cpu className="w-3.5 h-3.5 text-viking-amber animate-spin" />
                      Ingesting repository telemetry...
                    </span>
                    <span className="text-viking-crimson font-bold">{scanProgress}%</span>
                  </div>
                  <div className="w-full bg-white/10 h-1.5 overflow-hidden">
                    <div
                      className="bg-viking-crimson h-full transition-all duration-300"
                      style={{ width: `${scanProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={handleStartScan}
                disabled={isScanning || !username.trim()}
                className="px-6 py-3 bg-viking-crimson hover:bg-red-600 disabled:opacity-50 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg"
              >
                <span>{isScanning ? "Scanning Profile..." : "Analyze Repositories"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </VikingNotchedCard>
        )}

        {/* STEP 2: LANGUAGES & TECHNOLOGIES */}
        {step === 2 && (
          <VikingNotchedCard variant="dark" specTag="SPEC // LANGUAGES" className="p-8 space-y-6">
            <div className="space-y-2">
              <h3 className="font-mono text-lg font-bold text-white uppercase tracking-wider">
                2. Verify Detected Skills & Tech
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Review skills inferred from your public repositories and choose the skills you want the recommendation engine to use.
              </p>
            </div>

            {scanError && (
              <p className="text-xs font-mono text-viking-crimson">{scanError}</p>
            )}
            {detectedSkills.length > 0 && (
              <div className="p-3 bg-white/[0.02] border border-white/10 space-y-2">
                <p className="font-mono text-[10px] text-viking-amber uppercase">Detected public repository skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {detectedSkills.map((skill) => (
                    <span key={skill} className="px-2 py-1 text-[10px] font-mono border border-white/10 text-gray-300">{skill}</span>
                  ))}
                </div>
              </div>
            )}
            {/* Languages */}
            <div className="space-y-3">
              <label className="font-mono text-xs text-gray-300 uppercase block">
                Programming Languages
              </label>
              <div className="flex flex-wrap gap-2">
                {availableLanguages.map((lang) => {
                  const isSelected = languages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleToggle(lang, languages, setLanguages)}
                      className={`px-3 py-1.5 font-mono text-xs border transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-viking-crimson/20 border-viking-crimson text-white font-semibold"
                          : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 text-viking-crimson" />}
                      <span>{lang}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Technologies */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="font-mono text-xs text-gray-300 uppercase block">
                Frameworks & Libraries
              </label>
              <div className="flex flex-wrap gap-2">
                {availableTechnologies.map((tech) => {
                  const isSelected = technologies.includes(tech);
                  return (
                    <button
                      key={tech}
                      type="button"
                      onClick={() => handleToggle(tech, technologies, setTechnologies)}
                      className={`px-3 py-1.5 font-mono text-xs border transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-viking-steel/20 border-viking-steel text-white font-semibold"
                          : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 text-viking-steel" />}
                      <span>{tech}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-6 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 border border-white/10 text-gray-400 hover:text-white font-mono text-xs uppercase"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-3 bg-viking-crimson hover:bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2"
              >
                <span>Continue to Preferences</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </VikingNotchedCard>
        )}

        {/* STEP 3: PREFERENCES & DIFFICULTY */}
        {step === 3 && (
          <VikingNotchedCard variant="dark" specTag="SPEC // PREFERENCES" className="p-8 space-y-6">
            <div className="space-y-2">
              <h3 className="font-mono text-lg font-bold text-white uppercase tracking-wider">
                3. Preferred Difficulty & Areas
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Tailor the match scoring algorithm to your desired challenge level and preferred contribution domains.
              </p>
            </div>

            {/* Difficulty Radio */}
            <div className="space-y-3">
              <label className="font-mono text-xs text-gray-300 uppercase block">
                Preferred Issue Difficulty
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(["Beginner", "Intermediate", "Advanced"] as DifficultyLevel[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`p-4 border text-left font-mono transition-all viking-chamfer-br ${
                      difficulty === d
                        ? "bg-white/10 border-viking-amber text-white shadow-lg"
                        : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold uppercase">{d}</span>
                      {difficulty === d && <Check className="w-4 h-4 text-viking-amber" />}
                    </div>
                    <p className="text-[10px] text-gray-400">
                      {d === "Beginner" && "Good first issues, doc fixes & minor tweaks."}
                      {d === "Intermediate" && "Feature additions, bug fixes & unit tests."}
                      {d === "Advanced" && "Compiler work, kernel/SIMD, architectural refactors."}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Contribution Areas */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="font-mono text-xs text-gray-300 uppercase block">
                Target Contribution Areas
              </label>
              <div className="flex flex-wrap gap-2">
                {availableAreas.map((area) => {
                  const isSelected = contributionAreas.includes(area);
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => handleToggle(area, contributionAreas, setContributionAreas)}
                      className={`px-3 py-1.5 font-mono text-xs border transition-all ${
                        isSelected
                          ? "bg-viking-amber/20 border-viking-amber text-white font-semibold"
                          : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                      }`}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Issue Labels */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="font-mono text-xs text-gray-300 uppercase block">
                Preferred GitHub Issue Labels
              </label>
              <div className="flex flex-wrap gap-2">
                {availableLabels.map((lbl) => {
                  const isSelected = labels.includes(lbl);
                  return (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => handleToggle(lbl, labels, setLabels)}
                      className={`px-2.5 py-1 font-mono text-[11px] border transition-all ${
                        isSelected
                          ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-semibold"
                          : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                      }`}
                    >
                      #{lbl}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-6 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 border border-white/10 text-gray-400 hover:text-white font-mono text-xs uppercase"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="px-6 py-3 bg-viking-crimson hover:bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2"
              >
                <span>Continue to Availability</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </VikingNotchedCard>
        )}

        {/* STEP 4: AVAILABILITY & CALIBRATION */}
        {step === 4 && (
          <VikingNotchedCard variant="dark" specTag="SPEC // CONFIRMATION" className="p-8 space-y-6">
            <div className="space-y-2">
              <h3 className="font-mono text-lg font-bold text-white uppercase tracking-wider">
                4. Weekly Availability & Confirmation
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Set how many hours you can contribute per week so issues can be sized to fit your schedule.
              </p>
            </div>

            <div className="p-6 bg-white/[0.02] border border-white/10 space-y-4">
              <div className="flex justify-between items-center font-mono">
                <span className="text-xs text-gray-300 uppercase">WEEKLY TIME BUDGET:</span>
                <span className="text-xl font-bold text-viking-crimson">{availabilityHours} HOURS / WEEK</span>
              </div>
              <input
                type="range"
                min="2"
                max="40"
                step="2"
                value={availabilityHours}
                onChange={(e) => setAvailabilityHours(Number(e.target.value))}
                className="w-full accent-viking-crimson bg-white/10 h-2 rounded-none cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-gray-500">
                <span>2 hrs (Casual)</span>
                <span>10 hrs (Regular)</span>
                <span>40 hrs (Full-time)</span>
              </div>
            </div>

            {/* Profile Summary Card */}
            <div className="p-4 bg-viking-dark-card border border-white/10 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-gray-500">PROFILE HANDLE:</span>
                <span className="text-white font-bold">@{username}</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-gray-500">TOP LANGUAGES:</span>
                <span className="text-viking-steel">{languages.join(", ")}</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-gray-500">DIFFICULTY LEVEL:</span>
                <span className="text-viking-amber font-bold uppercase">{difficulty}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">ENGINE STATUS:</span>
                <StatusPill label="READY TO MATCH" variant="success" size="sm" />
              </div>
            </div>

            <div className="pt-6 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-4 py-2 border border-white/10 text-gray-400 hover:text-white font-mono text-xs uppercase"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="px-8 py-3.5 bg-viking-crimson hover:bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-2xl transition-all"
              >
                <span>Launch Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </VikingNotchedCard>
        )}
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center bg-viking-dark font-mono text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-2 h-3 viking-hazard-stripe" />
            <span>CALIBRATING PROFILING MATRIX...</span>
          </div>
        </div>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}
