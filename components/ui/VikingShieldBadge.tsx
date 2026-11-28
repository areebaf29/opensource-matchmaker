"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface VikingShieldBadgeProps {
  score?: number;
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const VikingShieldBadge: React.FC<VikingShieldBadgeProps> = ({
  score,
  label = "MATCH",
  size = "md",
  className,
}) => {
  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-1 text-xs",
    lg: "px-3.5 py-1.5 text-sm font-semibold",
  };

  const getScoreColor = (val: number) => {
    if (val >= 90) return "text-emerald-400 border-emerald-500/40 bg-emerald-950/30";
    if (val >= 75) return "text-viking-amber border-viking-amber/40 bg-amber-950/30";
    return "text-viking-crimson border-viking-crimson/40 bg-red-950/30";
  };

  return (
    <div
      className={cn(
        "relative inline-flex items-center gap-1.5 font-mono uppercase tracking-wider border",
        score !== undefined ? getScoreColor(score) : "text-white border-viking-dark-border bg-viking-dark-card",
        "before:absolute before:-top-1 before:-left-1 before:w-1 before:h-1 before:bg-viking-crimson",
        sizeClasses[size],
        className
      )}
    >
      <div className="w-2.5 h-3 viking-hazard-stripe rounded-[1px] flex-shrink-0" />
      <span className="font-bold">{score !== undefined ? `${score}%` : ""}</span>
      {label && <span className="opacity-80 text-[9px]">{label}</span>}
    </div>
  );
};
