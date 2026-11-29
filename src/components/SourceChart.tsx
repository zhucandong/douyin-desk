"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { SOURCE_LABELS, type SourceType } from "@/lib/types";
import { formatNumber } from "@/lib/format";

const COLORS: Record<SourceType, string> = {
  group: "#0f766e",
  video: "#0369a1",
  account: "#b45309",
  other: "#64748b",
};

type Item = { source_type: SourceType; lead_count: number };

export function SourceChart({ data }: { data: Item[] }) {
  const chartData = data.map((d) => ({
    ...d,
    name: SOURCE_LABELS[d.source_type],
  }));

  return (
    <div className="panel rounded-2xl p-4 md:p-5">
      <h2 className="display text-xl font-semibold">客户来源分布</h2>
      <p className="mt-1 text-sm text-[var(--ink-soft)]">
        群 / 视频 / 账号 / 其他渠道
      </p>
      <div className="mt-2 grid gap-4 md:grid-cols-[1.1fr_0.9fr] md:items-center">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="lead_count"
                nameKey="name"
                innerRadius={48}
                outerRadius={78}
                paddingAngle={3}
              >
                {chartData.map((entry) => (
                  <Cell
                    key={entry.source_type}
                    fill={COLORS[entry.source_type]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatNumber(Number(value ?? 0))}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="space-y-2">
          {chartData.map((item) => (
            <li
              key={item.source_type}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ background: COLORS[item.source_type] }}
                />
                {item.name}
              </span>
              <strong>{formatNumber(item.lead_count)}</strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
