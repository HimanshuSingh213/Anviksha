"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  ReferenceLine,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { TrendingUp } from "lucide-react";
import type { ChartPoint } from "./simulator-math";

interface SimulatorChartProps {
  points: ChartPoint[];
  targetCgpa: number | null;
}

const AXIS_TICK = { fill: "var(--foreground-muted)", fontSize: 11 };

export default function SimulatorChart({ points, targetCgpa }: SimulatorChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (points.length === 0) {
    return (
      <div className="home-panel flex h-56 flex-col items-center justify-center p-5 text-center">
        <TrendingUp size={20} className="text-foreground-muted" aria-hidden="true" />
        <p className="mt-2 text-xs font-medium text-foreground-secondary">
          Add at least one semester with SGPA to visualize your trajectory.
        </p>
      </div>
    );
  }

  return (
    <section className="home-panel overflow-hidden p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
            Trajectory
          </p>
          <h3 className="text-sm font-semibold text-foreground">SGPA &amp; CGPA Curve</h3>
        </div>

        <div className="flex items-center gap-3 font-mono text-[10px] text-foreground-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-gold" />
            SGPA
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-grade-excellent" />
            CGPA
          </span>
        </div>
      </div>

      <div className="h-56 w-full">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="simSgpaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--gold-fill)" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="var(--gold-fill)" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="semLabel" tick={AXIS_TICK} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} tick={AXIS_TICK} axisLine={false} tickLine={false} />

              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--surface-elevated)",
                  border: "1px solid var(--border-strong)",
                  borderRadius: "0.5rem",
                  fontSize: "11px",
                  fontFamily: "var(--font-geist-mono)",
                }}
                formatter={(value, name) => [
                  Number(value).toFixed(2),
                  name === "sgpa" ? "SGPA" : "CGPA",
                ]}
              />

              {targetCgpa !== null && (
                <ReferenceLine
                  y={targetCgpa}
                  stroke="var(--gold-fill)"
                  strokeDasharray="4 4"
                  strokeOpacity={0.65}
                />
              )}

              <Area
                type="monotone"
                dataKey="sgpa"
                stroke="var(--gold-fill)"
                strokeWidth={2}
                fill="url(#simSgpaFill)"
                dot={{ r: 3.5, fill: "var(--gold-fill)", strokeWidth: 0 }}
                isAnimationActive={false}
              />

              <Line
                type="monotone"
                dataKey="cgpa"
                stroke="var(--grade-excellent-fill)"
                strokeWidth={2}
                dot={{ r: 3, fill: "var(--grade-excellent-fill)", strokeWidth: 0 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
