"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { formatCompactUSD, formatNumber, formatPct, formatUSD, truncateLabel } from "@/lib/format";
import type { DashboardResponse, GroupRow } from "@/lib/types";

const GRID_COLOR = "#1e293b";
const AXIS_COLOR = "#94a3b8";

const TOOLTIP_STYLE = {
  backgroundColor: "#0b1120",
  border: "1px solid #334155",
  borderRadius: "8px",
  color: "#f1f5f9",
  fontSize: "12px",
};

export function ChartCard({
  title,
  subtitle,
  children,
  badge,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  badge?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
          <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
        </div>
        {badge && (
          <span className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-300">
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export function AnnualPerformanceChart({
  data,
}: {
  data: DashboardResponse["trends"]["annual"];
}) {
  const formatted = data.map((d) => ({
    ...d,
    yearLabel: d.is_partial ? `${d.year}*` : `${d.year}`,
    valueM: Number((d.commodity_value_usd / 1_000_000).toFixed(2)),
    freightM: Number((d.total_freight_usd / 1_000_000).toFixed(2)),
  }));

  return (
    <div className="h-[310px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={formatted} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey="yearLabel" stroke={AXIS_COLOR} fontSize={12} tickLine={false} />
          <YAxis
            yAxisId="left"
            stroke={AXIS_COLOR}
            fontSize={12}
            tickLine={false}
            tickFormatter={(v) => `$${v}M`}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[60, 105]}
            stroke="#10b981"
            fontSize={12}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(value: number, name: string) => {
              if (name.includes("OTD")) return [`${value.toFixed(2)}%`, name];
              return [`$${value.toFixed(2)}M`, name];
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Bar
            yAxisId="left"
            dataKey="valueM"
            name="Nilai Komoditas ($M)"
            fill="#38bdf8"
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
          <Bar
            yAxisId="left"
            dataKey="freightM"
            name="Biaya Freight ($M)"
            fill="#818cf8"
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="on_time_rate_pct"
            name="Shipment OTD (%)"
            stroke="#10b981"
            strokeWidth={2.5}
            dot={{ r: 4, fill: "#10b981" }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function QuarterlyTrendChart({
  data,
}: {
  data: DashboardResponse["trends"]["quarterly"];
}) {
  const formatted = data.map((d) => ({
    ...d,
    freightM: Number((d.total_freight_usd / 1_000_000).toFixed(2)),
  }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={formatted} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
          <XAxis
            dataKey="quarter"
            stroke={AXIS_COLOR}
            fontSize={11}
            tickLine={false}
            interval={5}
          />
          <YAxis
            yAxisId="left"
            stroke={AXIS_COLOR}
            fontSize={12}
            tickLine={false}
            tickFormatter={(v) => `$${v}M`}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[50, 105]}
            stroke="#f59e0b"
            fontSize={12}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(val: number, name: string) =>
              name.includes("OTD") ? [`${val.toFixed(2)}%`, name] : [`$${val.toFixed(2)}M`, name]
            }
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Bar
            yAxisId="left"
            dataKey="freightM"
            name="Biaya Freight Kuartalan ($M)"
            fill="#6366f1"
            radius={[3, 3, 0, 0]}
            isAnimationActive={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="on_time_rate_pct"
            name="Shipment OTD (%)"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ModeTradeoffChart({ data }: { data: GroupRow[] }) {
  const formatted = data.map((d) => ({
    name: d.name,
    otd: d.on_time_rate_pct ?? 0,
    freightRatio: d.freight_to_covered_value_pct ?? 0,
    freightPerKg: d.median_freight_per_kg ?? 0,
    shipments: d.shipments,
  }));

  return (
    <div className="h-[310px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={formatted} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey="name" stroke={AXIS_COLOR} fontSize={12} tickLine={false} />
          <YAxis
            yAxisId="left"
            domain={[0, 105]}
            stroke={AXIS_COLOR}
            fontSize={12}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            stroke="#38bdf8"
            fontSize={12}
            tickLine={false}
            tickFormatter={(v) => `$${v}`}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(val: number, name: string) =>
              name.includes("USD/kg") ? [`$${val.toFixed(2)}/kg`, name] : [`${val.toFixed(2)}%`, name]
            }
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Bar
            yAxisId="left"
            dataKey="otd"
            name="Shipment OTD (%)"
            fill="#10b981"
            radius={[4, 4, 0, 0]}
            maxBarSize={38}
            isAnimationActive={false}
          />
          <Bar
            yAxisId="left"
            dataKey="freightRatio"
            name="Freight % of Value"
            fill="#f59e0b"
            radius={[4, 4, 0, 0]}
            maxBarSize={38}
            isAnimationActive={false}
          />
          <Bar
            yAxisId="right"
            dataKey="freightPerKg"
            name="Median Freight (USD/kg)"
            fill="#38bdf8"
            radius={[4, 4, 0, 0]}
            maxBarSize={38}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HorizontalRankingChart({
  data,
  metricKey,
  metricLabel,
  color = "#38bdf8",
  isCurrency = true,
}: {
  data: GroupRow[];
  metricKey: "total_freight_usd" | "commodity_value_usd" | "freight_to_covered_value_pct" | "on_time_rate_pct";
  metricLabel: string;
  color?: string;
  isCurrency?: boolean;
}) {
  const formatted = [...data]
    .slice(0, 10)
    .map((d) => ({
      shortName: truncateLabel(d.name, 20),
      fullName: d.name,
      val: d[metricKey] ?? 0,
      otd: d.on_time_rate_pct ?? 0,
      shipments: d.shipments,
    }))
    .reverse();

  return (
    <div className="h-[340px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={formatted} layout="vertical" margin={{ top: 5, right: 24, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} horizontal={false} />
          <XAxis
            type="number"
            stroke={AXIS_COLOR}
            fontSize={11}
            tickLine={false}
            tickFormatter={(v) => (isCurrency ? formatCompactUSD(v) : `${v}%`)}
          />
          <YAxis
            type="category"
            dataKey="shortName"
            width={138}
            stroke={AXIS_COLOR}
            fontSize={11}
            tickLine={false}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(value: number) => [
              isCurrency ? formatUSD(value) : formatPct(value),
              metricLabel,
            ]}
            labelFormatter={(_, payload) =>
              payload?.[0]?.payload?.fullName
                ? `${payload[0].payload.fullName} (${formatNumber(payload[0].payload.shipments)} ASN)`
                : ""
            }
          />
          <Bar dataKey="val" name={metricLabel} fill={color} radius={[0, 4, 4, 0]} maxBarSize={20} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DelayBucketChart({
  data,
}: {
  data: DashboardResponse["distributions"]["delay_buckets"];
}) {
  const getColor = (bucket: string) => {
    if (bucket.startsWith("Early")) return "#38bdf8";
    if (bucket.startsWith("Exact")) return "#10b981";
    if (bucket === "Late (1-7d)") return "#f59e0b";
    return "#f43f5e";
  };

  return (
    <div className="h-[290px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
          <XAxis
            dataKey="bucket"
            stroke={AXIS_COLOR}
            fontSize={10}
            tickLine={false}
            interval={0}
            tickFormatter={(v: string) => (v === "Exact On-Time (0d)" ? "On-Time (0d)" : v)}
          />
          <YAxis stroke={AXIS_COLOR} fontSize={11} tickLine={false} />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(val: number) => [formatNumber(val), "Jumlah Pengiriman (ASN)"]}
          />
          <Bar dataKey="shipments" name="Jumlah Pengiriman" radius={[4, 4, 0, 0]} maxBarSize={48} isAnimationActive={false}>
            {data.map((entry) => (
              <Cell key={entry.bucket} fill={getColor(entry.bucket)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FreightHistogramChart({
  data,
}: {
  data: DashboardResponse["distributions"]["freight_histogram"];
}) {
  return (
    <div className="h-[290px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey="bin" stroke={AXIS_COLOR} fontSize={11} tickLine={false} />
          <YAxis stroke={AXIS_COLOR} fontSize={11} tickLine={false} />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(val: number) => [formatNumber(val), "Jumlah Pengiriman (ASN)"]}
          />
          <Bar dataKey="shipments" name="Jumlah Pengiriman" fill="#a78bfa" radius={[4, 4, 0, 0]} maxBarSize={48} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeightFreightScatter({
  data,
}: {
  data: DashboardResponse["distributions"]["scatter_weight_vs_freight"];
}) {
  const modes = [
    { key: "Air", color: "#38bdf8" },
    { key: "Truck", color: "#10b981" },
    { key: "Air Charter", color: "#f59e0b" },
    { key: "Ocean", color: "#f43f5e" },
  ];

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 10, right: 20, left: 8, bottom: 12 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
          <XAxis
            type="number"
            dataKey="weight_kg"
            name="Berat (kg)"
            stroke={AXIS_COLOR}
            fontSize={11}
            tickFormatter={(v) => `${(v / 1000).toFixed(0)}t`}
          />
          <YAxis
            type="number"
            dataKey="freight_usd"
            name="Biaya Freight (USD)"
            stroke={AXIS_COLOR}
            fontSize={11}
            tickFormatter={(v) => formatCompactUSD(v)}
          />
          <ZAxis type="number" dataKey="value_usd" range={[25, 180]} name="Nilai Komoditas" />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            contentStyle={TOOLTIP_STYLE}
            formatter={(val: number, name: string) => {
              if (name.includes("Berat")) return [`${formatNumber(val)} kg`, name];
              if (name.includes("Freight") || name.includes("Nilai")) return [formatUSD(val), name];
              return [val, name];
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          {modes.map((m) => (
            <Scatter
              key={m.key}
              name={m.key}
              data={data.filter((d) => d.shipment_mode === m.key)}
              fill={m.color}
              fillOpacity={0.72}
              isAnimationActive={false}
            />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CorrelationHeatmap({
  spearman,
  n,
}: {
  spearman: Record<string, Record<string, number>>;
  n: number;
}) {
  const keys = [
    { k: "shipment_freight_usd", label: "Freight (USD)" },
    { k: "shipment_weight_kg", label: "Berat (kg)" },
    { k: "shipment_total_value_usd", label: "Nilai Komoditas" },
    { k: "shipment_line_count", label: "Jumlah Line" },
    { k: "delivery_delay_days", label: "Delay (Hari)" },
  ];

  const cellColor = (val: number) => {
    if (val >= 0.7) return "bg-sky-500/40 text-sky-100 border-sky-400/40";
    if (val >= 0.3) return "bg-sky-500/20 text-sky-200 border-sky-500/20";
    if (val > 0.05) return "bg-slate-700/60 text-slate-200 border-slate-700";
    if (val < -0.05) return "bg-rose-500/20 text-rose-200 border-rose-500/20";
    return "bg-slate-800/70 text-slate-400 border-slate-800";
  };

  return (
    <div>
      <div className="mb-2 text-xs text-slate-400">
        Korelasi Rank Spearman (ρ) pada <span className="font-semibold text-slate-200">{formatNumber(n)}</span> pengiriman lengkap
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="p-2 text-left text-slate-400">Variabel</th>
              {keys.map((col) => (
                <th key={col.k} className="p-2 text-center font-medium text-slate-300">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {keys.map((row) => (
              <tr key={row.k}>
                <td className="p-2 font-medium text-slate-300">{row.label}</td>
                {keys.map((col) => {
                  const v = spearman?.[row.k]?.[col.k] ?? 0;
                  return (
                    <td key={col.k} className="p-1">
                      <div
                        className={`rounded-md border px-2 py-2 text-center font-mono font-semibold ${cellColor(v)}`}
                      >
                        {v.toFixed(2)}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
