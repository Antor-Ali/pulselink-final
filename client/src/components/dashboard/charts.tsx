"use client";

import { Activity, CalendarDays, CalendarRange, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ChartPoint, DonationStatus } from "@/types";

interface ChartCardProps {
  title: string;
  caption: string;
  data: ChartPoint[];
  tone: "crimson" | "gold" | "sage";
  variant: "bar" | "area";
  icon: typeof Activity;
}

const TONES = {
  crimson: {
    stroke: "#c9203c",
    fill: "#c9203c",
    soft: "rgba(201, 32, 60, 0.14)",
    tile: "bg-rose text-crimson",
    gradient: "gradCrimson",
  },
  gold: {
    stroke: "#b78120",
    fill: "#d7a13b",
    soft: "rgba(215, 161, 59, 0.2)",
    tile: "bg-amber-50 text-amber-700",
    gradient: "gradGold",
  },
  sage: {
    stroke: "#2f6f5e",
    fill: "#2f6f5e",
    soft: "rgba(47, 111, 94, 0.15)",
    tile: "bg-sage-soft text-sage",
    gradient: "gradSage",
  },
} as const;

const tooltipStyle = {
  background: "#fffdf8",
  border: "1px solid #e5d9ca",
  borderRadius: "14px",
  boxShadow: "0 14px 36px -20px rgba(35, 20, 22, 0.35)",
  fontSize: "12px",
  fontWeight: 700,
  color: "#3d1018",
  padding: "8px 12px",
};

function ChartCard({ title, caption, data, tone, variant, icon: Icon }: ChartCardProps) {
  const palette = TONES[tone];
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <article className="flex h-full flex-col rounded-[1.75rem] border border-line/80 bg-cream p-5 shadow-card sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-crimson">{caption}</p>
          <h3 className="mt-1 font-display text-[1.35rem] leading-tight text-oxblood">{title}</h3>
        </div>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-2xl", palette.tile)}>
          <Icon className="size-[18px]" aria-hidden />
        </span>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <p className="font-display text-[2rem] font-semibold leading-none text-oxblood">{total}</p>
        <p className="text-xs font-semibold text-muted">
          request{total === 1 ? "" : "s"} in this window
        </p>
      </div>

      <div className="mt-4 h-[190px] w-full" aria-label={`${title} chart`}>
        <ResponsiveContainer width="100%" height="100%">
          {variant === "bar" ? (
            <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="#e9dfd2" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10.5, fill: "#766a66", fontWeight: 700 }}
                interval={0}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10.5, fill: "#766a66", fontWeight: 600 }}
                width={36}
              />
              <Tooltip
                cursor={{ fill: "rgba(61, 16, 24, 0.05)", radius: 8 }}
                contentStyle={tooltipStyle}
                labelStyle={{ color: "#766a66", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em" }}
                formatter={(value) => [`${value} request${Number(value) === 1 ? "" : "s"}`, "Created"]}
              />
              <Bar dataKey="count" fill={palette.fill} radius={[7, 7, 3, 3]} maxBarSize={30} />
            </BarChart>
          ) : (
            <AreaChart data={data} margin={{ top: 8, right: 6, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id={palette.gradient} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={palette.fill} stopOpacity={0.32} />
                  <stop offset="100%" stopColor={palette.fill} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="#e9dfd2" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10.5, fill: "#766a66", fontWeight: 700 }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10.5, fill: "#766a66", fontWeight: 600 }}
                width={36}
              />
              <Tooltip
                cursor={{ stroke: palette.stroke, strokeWidth: 1, strokeDasharray: "4 4" }}
                contentStyle={tooltipStyle}
                labelStyle={{ color: "#766a66", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em" }}
                formatter={(value) => [`${value} request${Number(value) === 1 ? "" : "s"}`, "Created"]}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke={palette.stroke}
                strokeWidth={2.5}
                fill={`url(#${palette.gradient})`}
                activeDot={{ r: 4.5, fill: palette.stroke, stroke: "#fffdf8", strokeWidth: 2.5 }}
                dot={{ r: 2.5, fill: palette.stroke, strokeWidth: 0 }}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </article>
  );
}

export function RequestCharts({
  charts,
}: {
  charts: { daily: ChartPoint[]; weekly: ChartPoint[]; monthly: ChartPoint[] };
}) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <ChartCard
        title="Daily requests"
        caption="Last 7 days"
        data={charts.daily}
        tone="crimson"
        variant="bar"
        icon={CalendarDays}
      />
      <ChartCard
        title="Weekly requests"
        caption="Last 6 weeks"
        data={charts.weekly}
        tone="gold"
        variant="area"
        icon={CalendarRange}
      />
      <ChartCard
        title="Monthly requests"
        caption="Last 6 months"
        data={charts.monthly}
        tone="sage"
        variant="area"
        icon={TrendingUp}
      />
    </div>
  );
}

export function StatusBreakdownCard({
  breakdown,
  className,
}: {
  breakdown: Record<DonationStatus, number>;
  className?: string;
}) {
  const order: DonationStatus[] = ["pending", "inprogress", "done", "canceled"];
  const total = order.reduce((sum, status) => sum + breakdown[status], 0);
  const barColors: Record<DonationStatus, string> = {
    pending: "bg-amber-400",
    inprogress: "bg-sky-500",
    done: "bg-emerald-500",
    canceled: "bg-stone-400",
  };

  return (
    <article className={cn("card-surface flex h-full flex-col p-5 sm:p-6", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-crimson">Request pipeline</p>
          <h3 className="mt-1 font-display text-[1.4rem] leading-tight text-oxblood">Status breakdown</h3>
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-oxblood/5 text-oxblood">
          <Activity className="size-[18px]" aria-hidden />
        </span>
      </div>

      <ul className="mt-6 flex-1 space-y-4">
        {order.map((status) => {
          const count = breakdown[status] ?? 0;
          const percent = total > 0 ? Math.round((count / total) * 100) : 0;
          return (
            <li key={status}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 font-bold text-ink/80">
                  <span className={cn("size-2 rounded-full", STATUS_META[status].dot)} aria-hidden />
                  {STATUS_META[status].label}
                </span>
                <span className="font-display text-lg leading-none text-oxblood">
                  {count}
                  <span className="ml-1 font-sans text-[11px] font-bold text-muted">{percent}%</span>
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper">
                <div
                  className={cn("h-full rounded-full transition-all duration-700", barColors[status])}
                  style={{ width: `${total > 0 ? Math.max(percent, count > 0 ? 4 : 0) : 0}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      {total === 0 ? (
        <p className="mt-4 rounded-2xl bg-paper px-3.5 py-2.5 text-xs leading-5 text-muted">
          No requests have been created yet — the first one will appear here.
        </p>
      ) : null}
    </article>
  );
}
