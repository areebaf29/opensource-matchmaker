import React from "react";
import Link from "next/link";
import { Terminal, Shield, GitBranch, Cpu } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-viking-dark-border bg-viking-dark text-gray-400 font-mono text-xs py-10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3.5 viking-hazard-stripe" />
              <span className="font-bold text-white tracking-widest text-sm uppercase">
                OPENSOURCE MATCHMAKER
              </span>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed max-w-md">
              Intelligent, skill-aware developer recommendation engine connecting engineers with high-affinity open-source issues. Designed with industrial Nordic precision inspired by the VIKING KRAN aesthetic.
            </p>
            <div className="flex items-center gap-3 pt-2 text-[10px] text-gray-500">
              <span className="flex items-center gap-1">
                <Cpu className="w-3 h-3 text-viking-amber" /> LATENCY: 18ms
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <GitBranch className="w-3 h-3 text-emerald-400" /> ENGINE: v2.4.0
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h6 className="font-bold text-white uppercase text-[11px] tracking-wider">
              NAVIGATION
            </h6>
            <ul className="space-y-1.5 text-xs">
              <li><Link href="/" className="hover:text-white transition-colors">01 // Landing</Link></li>
              <li><Link href="/onboarding" className="hover:text-white transition-colors">02 // Onboarding</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">03 // Dashboard</Link></li>
              <li><Link href="/discover" className="hover:text-white transition-colors">04 // Discover Issues</Link></li>
              <li><Link href="/analytics" className="hover:text-white transition-colors">05 // Skill Analytics</Link></li>
              <li><Link href="/saved" className="hover:text-white transition-colors">06 // Saved Issues</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h6 className="font-bold text-white uppercase text-[11px] tracking-wider">
              TECHNICAL SPEC
            </h6>
            <div className="p-3 bg-white/[0.02] border border-white/10 space-y-1.5 text-[10px]">
              <div className="flex justify-between">
                <span className="text-gray-500">SYSTEM:</span>
                <span className="text-gray-300">NEXT.JS 14 APP ROUTER</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">DESIGN DNA:</span>
                <span className="text-viking-crimson font-semibold">VIKING KRAN</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">AUTH / ADC:</span>
                <span className="text-gray-300">GITHUB OAUTH2</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">AI MATCH:</span>
                <span className="text-viking-steel">EXPLAINABLE V3</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-500 gap-4">
          <p>© 2026 OPENSOURCE MATCHMAKER — ALL RIGHTS RESERVED.</p>
          <p className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            OPERATIONAL // ALL REPOSITORY SCANNERS ACTIVE
          </p>
        </div>
      </div>
    </footer>
  );
};
