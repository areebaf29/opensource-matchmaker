"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Compass, 
  GitPullRequest, 
  BarChart3, 
  Bookmark, 
  Settings, 
  ShieldCheck, 
  Terminal,
  Activity,
  Layers,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import { mockDeveloperProfile } from "@/lib/mockData";

export const Sidebar: React.FC = () => {
  const pathname = usePathname();

  const sections = [
    {
      label: "INTELLIGENCE",
      items: [
        { name: "Main Dashboard", href: "/dashboard", icon: GitPullRequest, code: "01" },
        { name: "Discover Issues", href: "/discover", icon: Compass, code: "02" },
        { name: "Skill Analytics", href: "/analytics", icon: BarChart3, code: "03" },
      ],
    },
    {
      label: "WORKSPACE",
      items: [
        { name: "Saved Issues", href: "/saved", icon: Bookmark, code: "04", badge: "8" },
        { name: "Profile & Settings", href: "/settings", icon: Settings, code: "05" },
      ],
    },
  ];

  return (
    <aside className="w-64 flex-shrink-0 border-r border-viking-dark-border bg-viking-dark/80 backdrop-blur-sm hidden lg:flex flex-col justify-between py-6 min-h-[calc(100vh-4rem)]">
      <div className="space-y-8 px-4">
        {/* Developer Spec Summary */}
        <div className="p-3.5 bg-viking-dark-card border border-white/10 viking-chamfer-br relative">
          <div className="flex items-center gap-3">
            <img
              src={mockDeveloperProfile.avatarUrl}
              alt={mockDeveloperProfile.username}
              className="w-10 h-10 rounded-none border border-white/20 object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-white truncate">
                  {mockDeveloperProfile.fullName}
                </span>
                <span className="font-mono text-[9px] px-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  94.2
                </span>
              </div>
              <p className="font-mono text-[11px] text-gray-400">
                @{mockDeveloperProfile.username}
              </p>
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-gray-400">
            <span>DIFFICULTY:</span>
            <span className="text-viking-amber font-semibold uppercase">
              {mockDeveloperProfile.preferredDifficulty}
            </span>
          </div>
        </div>

        {/* Navigation Sections */}
        {sections.map((section) => (
          <div key={section.label} className="space-y-1.5">
            <div className="px-2 font-mono text-[9px] text-gray-500 uppercase tracking-widest flex items-center justify-between">
              <span>{section.label}</span>
              <span className="text-[8px] text-white/20">//</span>
            </div>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = 
                pathname === item.href || 
                (item.href !== "/" && pathname.startsWith(item.href)) ||
                (item.href === "/discover" && pathname.startsWith("/recommendations"));
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "group flex items-center justify-between px-3 py-2 font-mono text-xs transition-all relative border",
                    isActive
                      ? "text-white bg-white/5 border-white/10 font-medium"
                      : "text-gray-400 border-transparent hover:text-gray-200 hover:bg-white/[0.02]"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={cn(
                      "text-[9px] font-mono",
                      isActive ? "text-viking-crimson" : "text-gray-600 group-hover:text-gray-400"
                    )}>
                      {item.code}
                    </span>
                    <Icon className={cn("w-4 h-4 flex-shrink-0", isActive ? "text-viking-crimson" : "text-gray-500 group-hover:text-gray-300")} />
                    <span className="truncate">{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.2 bg-viking-amber/20 border border-viking-amber/40 text-viking-amber text-[9px] font-mono font-bold">
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-viking-crimson" />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* System Status Footer */}
      <div className="px-4 space-y-3 font-mono text-[10px]">
        <div className="p-3 bg-white/[0.02] border border-white/5 space-y-2">
          <div className="flex items-center justify-between text-gray-400">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-emerald-400" />
              API ENGINE
            </span>
            <span className="text-emerald-400">NOMINAL</span>
          </div>
          <div className="flex items-center justify-between text-gray-500">
            <span>INDEXED REPOS</span>
            <span className="text-gray-300">142,890</span>
          </div>
          <div className="flex items-center justify-between text-gray-500">
            <span>MATCH ACCURACY</span>
            <span className="text-gray-300">99.4%</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
