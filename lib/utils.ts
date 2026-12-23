import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number): string {
  // 999_999 rounds to "1000.0K", so promote anything that would round up to a
  // whole million before choosing the unit.
  if (num >= 999950) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toString();
}

export function getDifficultyColor(diff: string) {
  switch (diff.toLowerCase()) {
    case "beginner":
    case "good first issue":
      return "text-emerald-500 border-emerald-500/30 bg-emerald-500/10";
    case "intermediate":
      return "text-viking-amber border-viking-amber/30 bg-viking-amber/10";
    case "advanced":
      return "text-viking-crimson border-viking-crimson/30 bg-viking-crimson/10";
    default:
      return "text-slate-400 border-slate-700 bg-slate-800/40";
  }
}
