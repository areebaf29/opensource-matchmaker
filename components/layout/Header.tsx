"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  GitPullRequest, 
  Compass, 
  BarChart3, 
  Bookmark, 
  Settings, 
  Menu, 
  X, 
  Github, 
  Search,
  Sparkles
} from "lucide-react";
import { StatusPill } from "../ui/StatusPill";
import { cn } from "@/lib/utils";

export const Header: React.FC = () => {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Keyboard shortcut listener: Press "/" to focus search / discover
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && (e.target as HTMLElement).tagName !== "INPUT" && (e.target as HTMLElement).tagName !== "TEXTAREA") {
        e.preventDefault();
        window.location.href = "/discover";
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const navLinks = [
    { name: "Discover", href: "/discover", icon: Compass },
    { name: "Dashboard", href: "/dashboard", icon: GitPullRequest },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Saved", href: "/saved", icon: Bookmark, badge: "8" },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-viking-dark-border bg-viking-dark/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo with Viking Kran Shield Motif */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-8 h-9 bg-viking-dark-card border border-white/20 flex items-center justify-center viking-chamfer-br overflow-hidden shadow-lg group-hover:border-viking-crimson transition-colors">
              <div className="absolute inset-0 viking-hazard-stripe opacity-90 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10 w-4 h-5 bg-viking-dark flex items-center justify-center font-mono font-black text-xs text-white">
                M
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-black tracking-wider text-white uppercase">
                  OPENSOURCE
                </span>
                <span className="font-mono text-xs px-1.5 py-0.2 bg-viking-crimson/20 border border-viking-crimson text-viking-crimson font-bold uppercase tracking-widest text-[9px]">
                  MATCHMAKER
                </span>
              </div>
              <p className="text-[10px] font-mono text-gray-400 tracking-wider">
                SPEC // DEV_INTELLIGENCE_v2.4
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 font-mono text-xs">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = 
                pathname === link.href || 
                (link.href !== "/" && pathname.startsWith(link.href)) ||
                (link.href === "/discover" && pathname.startsWith("/recommendations"));
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-2 px-3.5 py-1.5 transition-all relative border border-transparent",
                    isActive
                      ? "text-white bg-white/5 border-white/10 font-medium"
                      : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.02]"
                  )}
                >
                  <Icon className={cn("w-3.5 h-3.5", isActive ? "text-viking-crimson" : "text-gray-500")} />
                  <span>{link.name}</span>
                  {link.badge && (
                    <span className="px-1.5 py-0.2 bg-viking-amber/20 border border-viking-amber/40 text-viking-amber text-[9px] font-mono font-bold">
                      {link.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-viking-crimson" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/discover"
            className="flex items-center gap-2 px-3 py-1.5 bg-viking-dark-card border border-white/10 text-xs font-mono text-gray-400 hover:text-white hover:border-white/20 transition-all rounded-none"
          >
            <Search className="w-3.5 h-3.5 text-gray-400" />
            <span>Search Issues...</span>
            <kbd className="px-1.5 py-0.5 bg-black/40 border border-white/10 text-[9px] text-gray-500 font-mono">
              /
            </kbd>
          </Link>

          <div className="h-5 w-[1px] bg-white/10" />

          {/* GitHub Connection Badge */}
          <Link href="/settings" className="flex items-center gap-2.5 group">
            <StatusPill label="ONLINE" variant="success" size="sm" />
            <div className="flex items-center gap-2 px-2.5 py-1 bg-white/5 border border-white/10 group-hover:border-white/30 transition-colors">
              <Github className="w-3.5 h-3.5 text-gray-300" />
              <span className="font-mono text-xs text-gray-200 font-medium">@viking-dev</span>
            </div>
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 border border-white/10 text-gray-400 hover:text-white bg-viking-dark-card"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-viking-dark-border bg-viking-dark px-4 py-4 space-y-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex items-center justify-between px-3 py-2 text-sm font-mono border",
                  isActive
                    ? "text-white bg-white/5 border-viking-crimson"
                    : "text-gray-400 border-white/5 hover:bg-white/[0.02]"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className={cn("w-4 h-4", isActive ? "text-viking-crimson" : "text-gray-500")} />
                  <span>{link.name}</span>
                </div>
                {link.badge && (
                  <span className="px-1.5 py-0.5 bg-viking-amber/20 border border-viking-amber/40 text-viking-amber text-xs font-mono">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
};
