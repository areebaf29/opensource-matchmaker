import { describe, expect, it } from "vitest";

import { cn, formatNumber, getDifficultyColor } from "./utils";

describe("cn", () => {
  it("joins class names", () => {
    expect(cn("flex", "items-center")).toBe("flex items-center");
  });

  it("drops falsy values so conditionals can be inlined", () => {
    expect(cn("flex", false && "hidden", undefined, null, "gap-2")).toBe("flex gap-2");
  });

  it("lets a later utility win over an earlier one in the same group", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("text-slate-400", "text-emerald-500")).toBe("text-emerald-500");
  });
});

describe("formatNumber", () => {
  it("leaves numbers under a thousand alone", () => {
    expect(formatNumber(0)).toBe("0");
    expect(formatNumber(7)).toBe("7");
    expect(formatNumber(999)).toBe("999");
  });

  it("switches to K at exactly a thousand", () => {
    expect(formatNumber(1000)).toBe("1.0K");
    expect(formatNumber(1500)).toBe("1.5K");
    expect(formatNumber(999949)).toBe("999.9K");
  });

  it("promotes to M instead of printing 1000.0K", () => {
    // 999_999 used to render as "1000.0K".
    expect(formatNumber(999999)).toBe("1.0M");
    expect(formatNumber(999950)).toBe("1.0M");
  });

  it("switches to M at exactly a million", () => {
    expect(formatNumber(1000000)).toBe("1.0M");
    expect(formatNumber(1250000)).toBe("1.3M");
    expect(formatNumber(23000000)).toBe("23.0M");
  });

  it("keeps negative numbers as they are", () => {
    expect(formatNumber(-42)).toBe("-42");
  });
});

describe("getDifficultyColor", () => {
  it("uses the emerald palette for beginner work", () => {
    expect(getDifficultyColor("beginner")).toContain("emerald");
    expect(getDifficultyColor("Good First Issue")).toContain("emerald");
  });

  it("is case insensitive", () => {
    expect(getDifficultyColor("INTERMEDIATE")).toBe(getDifficultyColor("intermediate"));
    expect(getDifficultyColor("Advanced")).toBe(getDifficultyColor("advanced"));
  });

  it("gives each known level a different colour", () => {
    const colours = new Set(
      ["beginner", "intermediate", "advanced"].map(getDifficultyColor),
    );
    expect(colours.size).toBe(3);
  });

  it("falls back to the neutral palette for an unknown label", () => {
    expect(getDifficultyColor("expert")).toContain("slate");
    expect(getDifficultyColor("")).toContain("slate");
  });
});
