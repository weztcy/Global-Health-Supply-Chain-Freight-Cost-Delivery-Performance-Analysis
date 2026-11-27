import React from "react";

interface KpiCardProps {
  title: string;
  value: string;
  subtitle: string;
  badge?: string;
  tone?: "sky" | "emerald" | "amber" | "rose" | "violet";
  icon?: React.ReactNode;
}

const TONE_MAP: Record<NonNullable<KpiCardProps["tone"]>, string> = {
  sky: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  emerald: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  rose: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  violet: "border-violet-500/30 bg-violet-500/10 text-violet-300",
};

export function KpiCard({
  title,
  value,
  subtitle,
  badge,
  tone = "sky",
  icon,
}: KpiCardProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-4 shadow-sm transition-colors hover:border-slate-700">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
          {title}
        </span>
        {icon && (
          <div className={`rounded-lg border p-1.5 ${TONE_MAP[tone]}`}>{icon}</div>
        )}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="text-2xl font-bold tracking-tight text-slate-50">
          {value}
        </span>
        {badge && (
          <span
            className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${TONE_MAP[tone]}`}
          >
            {badge}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{subtitle}</p>
    </div>
  );
}
