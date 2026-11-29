"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber } from "@/lib/format";

type Point = {
  date: string;
  plays: number;
  impressions: number;
  intent_leads: number;
};

export function TrendChart({ data }: { data: Point[] }) {
  return (
    <div className="panel rounded-2xl p-4 md:p-5">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="display text-xl font-semibold">近 30 天趋势</h2>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">
            播放 / 曝光 / 意向客户自动汇总
          </p>
        </div>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="playsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f766e" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#0f766e" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="impressionsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0369a1" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#0369a1" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(21,32,43,0.08)" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(v) => String(v).slice(5)}
              stroke="#3d4f5f"
              fontSize={12}
            />
            <YAxis
              stroke="#3d4f5f"
              fontSize={12}
              tickFormatter={(v) => formatNumber(Number(v))}
            />
            <Tooltip
              formatter={(value) => formatNumber(Number(value ?? 0))}
              labelFormatter={(label) => `日期 ${label}`}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid rgba(21,32,43,0.1)",
              }}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="impressions"
              name="曝光"
              stroke="#0369a1"
              fill="url(#impressionsFill)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="plays"
              name="播放"
              stroke="#0f766e"
              fill="url(#playsFill)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="intent_leads"
              name="意向"
              stroke="#b45309"
              fill="transparent"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
