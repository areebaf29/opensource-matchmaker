"use client";

import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

interface LanguageDistributionChartProps {
  data: { name: string; percentage: number; color: string }[];
}

export const LanguageDistributionChart: React.FC<LanguageDistributionChartProps> = ({ data }) => {
  return (
    <div className="w-full h-48">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
        >
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fill: "#9CA3AF", fontSize: 11, fontFamily: "monospace" }}
            axisLine={false}
            tickLine={false}
            width={80}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#16181F",
              borderColor: "#282C37",
              color: "#F3F4F6",
              fontFamily: "monospace",
              fontSize: "12px",
            }}
            formatter={(val: number) => [`${val}%`, "Contribution Share"]}
          />
          <Bar dataKey="percentage" radius={[0, 2, 2, 0]} barSize={14}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
