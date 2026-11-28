import React from "react";
import { cn } from "@/lib/utils";
import { TechnicalCrosshair } from "./TechnicalCrosshair";

interface VikingNotchedCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: "dark" | "elevated" | "outline" | "highlight";
  specTag?: string;
  hasNotch?: boolean;
  crosshairs?: boolean;
}

export const VikingNotchedCard: React.FC<VikingNotchedCardProps> = ({
  children,
  className,
  variant = "dark",
  specTag,
  hasNotch = true,
  crosshairs = true,
  ...props
}) => {
  const variantStyles = {
    dark: "bg-viking-dark-card border border-viking-dark-border text-gray-200",
    elevated: "bg-viking-dark-elevated border border-white/10 text-white shadow-xl",
    outline: "bg-transparent border border-white/10 hover:border-white/20 transition-colors",
    highlight: "bg-viking-dark-card border border-viking-crimson/40 shadow-[0_0_15px_rgba(220,38,38,0.1)]",
  };

  return (
    <div
      className={cn(
        "relative transition-all duration-200",
        variantStyles[variant],
        hasNotch && "viking-chamfer-br",
        className
      )}
      {...props}
    >
      {crosshairs && <TechnicalCrosshair />}
      {specTag && (
        <div className="absolute top-0 right-0 px-2 py-0.5 bg-white/5 border-b border-l border-white/10 font-mono text-[9px] text-gray-400 tracking-widest uppercase">
          {specTag}
        </div>
      )}
      {children}
    </div>
  );
};
