import React from "react";
import { cn } from "@/lib/utils";

interface StatusPillProps {
  label: string;
  variant?: "success" | "warning" | "danger" | "info" | "neutral";
  size?: "sm" | "md";
  dot?: boolean;
  className?: string;
}

export const StatusPill: React.FC<StatusPillProps> = ({
  label,
  variant = "neutral",
  size = "sm",
  dot = true,
  className,
}) => {
  const variantClasses = {
    success: "text-emerald-400 border-emerald-500/30 bg-emerald-950/20",
    warning: "text-viking-amber border-viking-amber/30 bg-amber-950/20",
    danger: "text-viking-crimson border-viking-crimson/30 bg-red-950/20",
    info: "text-viking-steel border-viking-steel/30 bg-sky-950/20",
    neutral: "text-gray-300 border-white/10 bg-white/5",
  };

  const dotColors = {
    success: "bg-emerald-400 shadow-[0_0_6px_#34D399]",
    warning: "bg-viking-amber shadow-[0_0_6px_#D97706]",
    danger: "bg-viking-crimson shadow-[0_0_6px_#DC2626]",
    info: "bg-viking-steel shadow-[0_0_6px_#38BDF8]",
    neutral: "bg-gray-400",
  };

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-1 text-xs",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono uppercase tracking-wider border rounded-none",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full", dotColors[variant])} />}
      <span>{label}</span>
    </span>
  );
};
