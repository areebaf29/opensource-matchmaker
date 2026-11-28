import React from "react";
import { cn } from "@/lib/utils";

interface TechnicalCrosshairProps {
  position?: "tl" | "tr" | "bl" | "br" | "all";
  className?: string;
  color?: string;
}

export const TechnicalCrosshair: React.FC<TechnicalCrosshairProps> = ({
  position = "all",
  className,
  color = "text-white/20",
}) => {
  return (
    <>
      {(position === "tl" || position === "all") && (
        <span className={cn("absolute -top-1.5 -left-1.5 select-none font-mono text-[10px] leading-none pointer-events-none", color, className)}>
          +
        </span>
      )}
      {(position === "tr" || position === "all") && (
        <span className={cn("absolute -top-1.5 -right-1.5 select-none font-mono text-[10px] leading-none pointer-events-none", color, className)}>
          +
        </span>
      )}
      {(position === "bl" || position === "all") && (
        <span className={cn("absolute -bottom-1.5 -left-1.5 select-none font-mono text-[10px] leading-none pointer-events-none", color, className)}>
          +
        </span>
      )}
      {(position === "br" || position === "all") && (
        <span className={cn("absolute -bottom-1.5 -right-1.5 select-none font-mono text-[10px] leading-none pointer-events-none", color, className)}>
          +
        </span>
      )}
    </>
  );
};
