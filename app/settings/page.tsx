"use client";

import React, { useState } from "react";
import { 
  Settings, 
  Github, 
  Save, 
  RefreshCw, 
  ShieldCheck, 
  User, 
  Sliders, 
  Check, 
  X,
  Lock,
  Eye,
  AlertCircle
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { VikingNotchedCard } from "@/components/ui/VikingNotchedCard";
import { StatusPill } from "@/components/ui/StatusPill";
import { mockDeveloperProfile } from "@/lib/mockData";
import { DifficultyLevel } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";

export default function SettingsPage() {
  const { toast } = useToast();
  const [profile, setProfile] = useState(mockDeveloperProfile);
  const [fullName, setFullName] = useState(profile.fullName);
  const [bio, setBio] = useState(profile.bio);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(profile.preferredDifficulty);
  const [weeklyHours, setWeeklyHours] = useState(profile.weeklyAvailabilityHours);
  const [skills, setSkills] = useState(profile.detectedSkills);
  const [newSkillName, setNewSkillName] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [telemetryPublic, setTelemetryPublic] = useState(true);
  const [includePreReleases, setIncludePreReleases] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile((prev) => ({
      ...prev,
      fullName,
      bio,
      preferredDifficulty: difficulty,
      weeklyAvailabilityHours: weeklyHours,
      detectedSkills: skills,
    }));
    toast({
      title: "Settings Saved",
      description: "Developer profile preferences and skill heuristics updated successfully.",
      type: "success",
    });
  };

  const handleSyncGitHub = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      toast({
        title: "GitHub Sync Complete",
        description: "Scanned 42 repositories. Commit telemetry refreshed.",
        type: "success",
      });
    }, 1200);
  };

  const handleRemoveSkill = (name: string) => {
    setSkills((prev) => prev.filter((s) => s.name !== name));
    toast({
      title: "Skill Removed",
      description: `Removed "${name}" from your active profile tags.`,
      type: "info",
    });
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    if (skills.some((s) => s.name.toLowerCase() === newSkillName.trim().toLowerCase())) {
      toast({
        title: "Skill Already Exists",
        description: `"${newSkillName}" is already listed in your skills.`,
        type: "error",
      });
      return;
    }
    setSkills((prev) => [
      ...prev,
      { name: newSkillName.trim(), level: "Proficient", confidence: 85 },
    ]);
    setNewSkillName("");
    toast({
      title: "Skill Added",
      description: `"${newSkillName.trim()}" added to detected competencies.`,
      type: "success",
    });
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
                CONFIGURATION // PROFILE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight">
              Developer Profile & Matchmaker Settings
            </h1>
            <p className="text-xs text-gray-400 font-mono">
              CALIBRATE HEURISTIC WEIGHTS • MANAGE DETECTED SKILLS • GITHUB OAUTH2 PERMISSIONS
            </p>
          </div>

          <button
            onClick={handleSyncGitHub}
            disabled={isSyncing}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/20 text-white font-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin text-viking-crimson" : ""}`} />
            <span>{isSyncing ? "Syncing Repositories..." : "Re-Sync GitHub Data"}</span>
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-8">
          {/* SECTION 1: GITHUB CONNECTION & PROFILE */}
          <VikingNotchedCard variant="dark" specTag="IDENTITY // OAUTH2" className="p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
              <div className="flex items-center gap-4">
                <img
                  src={profile.avatarUrl}
                  alt={profile.username}
                  className="w-16 h-16 border-2 border-white/20 object-cover"
                />
                <div>
                  <h3 className="text-lg font-bold text-white font-mono">
                    @{profile.username}
                  </h3>
                  <p className="text-xs text-gray-400 font-mono">
                    CONNECTED VIA GITHUB OAUTH • PERMISSIONS: READ:USER, REPO:PUBLIC
                  </p>
                </div>
              </div>
              <StatusPill label="CONNECTED (VALID TOKEN)" variant="success" size="md" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="font-mono text-xs text-gray-300 uppercase block">
                  Full Name / Display Moniker
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-viking-crimson"
                />
              </div>

              <div className="space-y-2">
                <label className="font-mono text-xs text-gray-300 uppercase block">
                  Bio / Focus Headline
                </label>
                <input
                  type="text"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-viking-crimson"
                />
              </div>
            </div>
          </VikingNotchedCard>

          {/* SECTION 2: DETECTED SKILLS EDITOR */}
          <VikingNotchedCard variant="dark" specTag="SKILL HEURISTICS" className="p-8 space-y-6">
            <div className="space-y-1">
              <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                Detected Skills & Competency Tags
              </h3>
              <p className="text-xs text-gray-400 font-mono">
                Add or remove skills inferred by our scanner to adjust your match weighting
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {skills.map((sk) => (
                <div
                  key={sk.name}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 text-xs font-mono text-white"
                >
                  <span className="font-semibold">{sk.name}</span>
                  <span className="text-[10px] text-gray-400">({sk.confidence}%)</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(sk.name)}
                    className="text-gray-500 hover:text-viking-crimson ml-1"
                    title="Remove skill"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add skill input */}
            <div className="pt-2 flex flex-col sm:flex-row gap-2 max-w-md">
              <input
                type="text"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                placeholder="Add custom skill (e.g. GraphQL, eBPF)..."
                className="flex-1 bg-white/5 border border-white/10 px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-white/30"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-mono text-xs uppercase tracking-wider"
              >
                + Add Skill
              </button>
            </div>
          </VikingNotchedCard>

          {/* SECTION 3: RECOMMENDATION PREFERENCES */}
          <VikingNotchedCard variant="dark" specTag="CALIBRATION" className="p-8 space-y-6">
            <div className="space-y-1">
              <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                Algorithm Tuning & Difficulty
              </h3>
              <p className="text-xs text-gray-400 font-mono">
                Control the baseline challenge level and time commitments factored into match generation
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {/* Difficulty */}
              <div className="space-y-3">
                <label className="font-mono text-xs text-gray-300 uppercase block">
                  Target Difficulty
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Beginner", "Intermediate", "Advanced"] as DifficultyLevel[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`p-2.5 font-mono text-xs border text-center transition-all ${
                        difficulty === d
                          ? "bg-viking-amber/20 border-viking-amber text-viking-amber font-bold"
                          : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Weekly Availability */}
              <div className="space-y-3">
                <div className="flex justify-between items-center font-mono text-xs">
                  <span className="text-gray-300 uppercase">WEEKLY TIME BUDGET:</span>
                  <span className="text-viking-crimson font-bold">{weeklyHours} HOURS</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="40"
                  step="2"
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="w-full accent-viking-crimson bg-white/10 h-1.5 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-gray-500">
                  <span>2h</span>
                  <span>10h</span>
                  <span>40h</span>
                </div>
              </div>
            </div>
          </VikingNotchedCard>

          {/* SECTION 4: PRIVACY & SYSTEM SETTINGS */}
          <VikingNotchedCard variant="dark" specTag="GOVERNANCE" className="p-8 space-y-4">
            <div className="space-y-1">
              <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                Privacy & Data Governance
              </h3>
              <p className="text-xs text-gray-400 font-mono">
                Manage public match profile visibility and telemetry ingestion
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/5 cursor-pointer">
                <div className="space-y-0.5">
                  <span className="font-mono text-xs text-white block">
                    Public Developer Profile
                  </span>
                  <span className="font-mono text-[10px] text-gray-500">
                    Allow open-source maintainers to inspect your match score when you submit PRs
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={telemetryPublic}
                  onChange={(e) => setTelemetryPublic(e.target.checked)}
                  className="w-4 h-4 accent-viking-crimson rounded-none cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/5 cursor-pointer">
                <div className="space-y-0.5">
                  <span className="font-mono text-xs text-white block">
                    Pre-Release & Experimental Repositories
                  </span>
                  <span className="font-mono text-[10px] text-gray-500">
                    Include bleeding-edge alpha and beta framework tickets in match catalog
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={includePreReleases}
                  onChange={(e) => setIncludePreReleases(e.target.checked)}
                  className="w-4 h-4 accent-viking-crimson rounded-none cursor-pointer"
                />
              </label>
            </div>
          </VikingNotchedCard>

          {/* SAVE BUTTON */}
          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="px-8 py-3.5 bg-viking-crimson hover:bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-2xl transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
