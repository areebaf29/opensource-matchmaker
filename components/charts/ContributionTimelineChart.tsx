"use client";

import React from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";

interface ContributionTimelineChartProps {
  data: { month: string; commits: number; prs: number; issues: number }[];
}

export const ContributionTimelineChart: React.FC<ContributionTimelineChartProps> = ({ data }) => {
  return (
    <div className="w-full h-56">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="vikingCommits" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#DC2626" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="vikingPRs" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#38BDF8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="month"
            tick={{ fill: "#6B7280", fontSize: 10, fontFamily: "monospace" }}
            axisLine={{ stroke: "#282C37" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#6B7280", fontSize: 10, fontFamily: "monospace" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#16181F",
              borderColor: "#282C37",
              color: "#F3F4F6",
              fontFamily: "monospace",
              fontSize: "11px",
            }}
          />
          <Area
            type="monotone"
            dataKey="commits"
            name="Commits"
            stroke="#DC2626"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#vikingCommits)"
          />
          <Area
            type="monotone"
            dataKey="prs"
            name="Merged PRs"
            stroke="#38BDF8"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#vikingPRs)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
