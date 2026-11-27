"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  Clock,
  DollarSign,
  Filter,
  Layers,
  Lightbulb,
  Package,
  RotateCcw,
  ShieldCheck,
  Table2,
  TrendingUp,
  Truck,
} from "lucide-react";
import {
  AnnualPerformanceChart,
  ChartCard,
  CorrelationHeatmap,
  DelayBucketChart,
  FreightHistogramChart,
  HorizontalRankingChart,
  ModeTradeoffChart,
  QuarterlyTrendChart,
  WeightFreightScatter,
} from "@/components/Charts";
import { InsightsView } from "@/components/InsightsView";
import { KpiCard } from "@/components/KpiCard";
import { ShipmentsTable } from "@/components/ShipmentsTable";
import { formatCompactUSD, formatNumber, formatPct, formatUSD } from "@/lib/format";
import type { DashboardResponse, FilterState, MetadataResponse, NavTab } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const DEFAULT_FILTERS: FilterState = {
  year_from: "",
  year_to: "",
  fulfill_via: "All",
  shipment_mode: "All",
  product_group: "All",
  country: "All",
};

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
  { id: "ringkasan", label: "Ringkasan", icon: <Activity className="h-4 w-4" /> },
  { id: "tren", label: "Tren Kinerja", icon: <TrendingUp className="h-4 w-4" /> },
  { id: "segmen", label: "Segmen & Rute", icon: <Layers className="h-4 w-4" /> },
  { id: "distribusi", label: "Distribusi & Statistik", icon: <BarChart3 className="h-4 w-4" /> },
  { id: "detail", label: "Detail Data", icon: <Table2 className="h-4 w-4" /> },
  { id: "insights", label: "Insights & Rekomendasi", icon: <Lightbulb className="h-4 w-4" /> },
];

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<NavTab>("ringkasan");
  const [meta, setMeta] = useState<MetadataResponse | null>(null);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/metadata`)
      .then((r) => r.json())
      .then((m) => setMeta(m))
      .catch(() => setError("Gagal terhubung ke layanan API analitik (FastAPI port 8000)."));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      fulfill_via: filters.fulfill_via,
      shipment_mode: filters.shipment_mode,
      product_group: filters.product_group,
      country: filters.country,
    });
    if (filters.year_from) params.set("year_from", String(filters.year_from));
    if (filters.year_to) params.set("year_to", String(filters.year_to));

    setLoading(true);
    setError(null);
    fetch(`${API_BASE}/api/dashboard?${params.toString()}`, { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) {
          const errBody = await r.json().catch(() => ({}));
          throw new Error(errBody.detail || "Gagal memuat data dashboard");
        }
        return r.json();
      })
      .then((d) => setData(d))
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message || "Terjadi kesalahan saat memuat data.");
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [filters]);

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  return (
    <div className="flex min-h-screen bg-[#070b14] text-slate-100">
      {/* Sidebar Navigation */}
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-slate-800/90 bg-[#0b1120] p-4">
        <div className="mb-6 flex items-center gap-2.5 px-2 pt-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/15 text-sky-400">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
              SCMS Analytics
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition ${
                  active
                    ? "border border-sky-500/30 bg-sky-500/15 text-sky-300"
                    : "border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-4 rounded-xl border border-slate-800 bg-[#0f172a] p-3 text-[11px] text-slate-400">
          <div className="font-semibold text-slate-200">Cakupan Dataset</div>
          <div className="mt-1">
            Periode:{" "}
            <span className="text-slate-300">
              {meta?.date_range.min ?? "2006-05-02"} s.d. {meta?.date_range.max ?? "2015-09-14"}
            </span>
          </div>
          <div className="mt-0.5">Granularitas Utama: 7.030 ASN/DN (10.324 line item)</div>
          <div className="mt-1 text-amber-400/90">*2015 bersifat parsial (Jan–Sep)</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden px-6 py-5 lg:px-8">
        {/* Dashboard Header */}
        <header className="mb-5 border-b border-slate-800 pb-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-50 lg:text-2xl">
                Global Health Supply Chain Freight Cost &amp; Delivery Performance Analysis
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                Evaluasi efisiensi biaya <em>freight</em>, rasio logistik terhadap nilai komoditas,
                dan kinerja <em>On-Time Delivery</em> pada 43 negara dan 73 vendor (2006–2015).
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-1.5 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Rekonsiliasi Sumber: Tervalidasi</span>
            </div>
          </div>

          {/* Global Filters */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-800 bg-[#0f172a] p-3">
            <div className="flex items-center gap-1.5 pr-1 text-xs font-medium text-slate-300">
              <Filter className="h-3.5 w-3.5 text-sky-400" />
              Filter:
            </div>

            <select
              value={filters.year_from}
              onChange={(e) =>
                setFilters((f) => ({ ...f, year_from: e.target.value ? Number(e.target.value) : "" }))
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value="">Dari Tahun (Semua)</option>
              {meta?.filters.years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <select
              value={filters.year_to}
              onChange={(e) =>
                setFilters((f) => ({ ...f, year_to: e.target.value ? Number(e.target.value) : "" }))
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value="">Sampai Tahun (Semua)</option>
              {meta?.filters.years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <select
              value={filters.fulfill_via}
              onChange={(e) => setFilters((f) => ({ ...f, fulfill_via: e.target.value }))}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value="All">Semua Jalur Pemenuhan</option>
              {meta?.filters.fulfill_via.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            <select
              value={filters.shipment_mode}
              onChange={(e) => setFilters((f) => ({ ...f, shipment_mode: e.target.value }))}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value="All">Semua Moda Pengiriman</option>
              {meta?.filters.shipment_mode.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            <select
              value={filters.product_group}
              onChange={(e) => setFilters((f) => ({ ...f, product_group: e.target.value }))}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value="All">Semua Grup Produk</option>
              {meta?.filters.product_group.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            <select
              value={filters.country}
              onChange={(e) => setFilters((f) => ({ ...f, country: e.target.value }))}
              className="max-w-[190px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value="All">Semua Negara (43)</option>
              {meta?.filters.countries.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </header>

        {/* Loading / Error / Empty States */}
        {error && (
          <div className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200">
            {error}
          </div>
        )}

        {loading && !data && (
          <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-12 text-center text-sm text-slate-400">
            Memuat metrik analitik dan visualisasi...
          </div>
        )}

        {data?.empty && (
          <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-12 text-center text-sm text-slate-400">
            Tidak ada data pengiriman yang cocok dengan kombinasi filter saat ini. Silakan klik{" "}
            <button onClick={resetFilters} className="text-sky-400 underline">
              Reset Filter
            </button>
            .
          </div>
        )}

        {data && !data.empty && (
          <>
            {/* KPI Cards Row (always visible on Ringkasan; compact summary available on other tabs too) */}
            {activeTab === "ringkasan" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <KpiCard
                    title="Total Nilai Komoditas"
                    value={formatCompactUSD(data.kpis.total_commodity_value_usd)}
                    subtitle={`${formatNumber(data.kpis.total_shipments)} pengiriman unik (${formatNumber(data.kpis.total_line_items)} line items)`}
                    badge={`${data.kpis.total_countries} Negara`}
                    tone="sky"
                    icon={<Package className="h-4 w-4" />}
                  />
                  <KpiCard
                    title="Total Biaya Freight (Numerik)"
                    value={formatCompactUSD(data.kpis.total_freight_usd)}
                    subtitle={`Mencakup ${formatNumber(data.kpis.shipments_with_freight)} ASN bernilai numerik · Median ${formatUSD(data.kpis.median_freight_usd)}`}
                    badge={`Asuransi ${formatCompactUSD(data.kpis.total_insurance_usd)}`}
                    tone="violet"
                    icon={<DollarSign className="h-4 w-4" />}
                  />
                  <KpiCard
                    title="Rasio Freight terhadap Nilai"
                    value={formatPct(data.kpis.freight_pct_covered_value)}
                    subtitle={`Median rasio per ASN: ${formatPct(data.kpis.median_freight_pct)} · Median tarif: ${formatUSD(data.kpis.median_freight_per_kg, 2)}/kg`}
                    badge="Efisiensi Biaya"
                    tone="amber"
                    icon={<TrendingUp className="h-4 w-4" />}
                  />
                  <KpiCard
                    title="On-Time Delivery (Shipment)"
                    value={formatPct(data.kpis.on_time_rate_shipment_pct)}
                    subtitle={`Line-item OTD: ${formatPct(data.kpis.on_time_rate_line_pct)} · Pengiriman terlambat: ${formatNumber(data.kpis.late_shipments)} ASN`}
                    badge="Reliabilitas"
                    tone="emerald"
                    icon={<Clock className="h-4 w-4" />}
                  />
                  <KpiCard
                    title="Jalur From RDC vs Direct Drop"
                    value={
                      data.comparisons.by_fulfill_via.length === 2
                        ? `${formatPct(
                            data.comparisons.by_fulfill_via.find((x) => x.name === "From RDC")
                              ?.on_time_rate_pct
                          )} vs ${formatPct(
                            data.comparisons.by_fulfill_via.find((x) => x.name === "Direct Drop")
                              ?.on_time_rate_pct
                          )}`
                        : formatPct(data.kpis.on_time_rate_shipment_pct)
                    }
                    subtitle="OTD Shipment From RDC (biaya rendah 3,41%) vs Direct Drop (biaya 6,82%)"
                    badge="χ² p = 5.7e-34"
                    tone="rose"
                    icon={<Truck className="h-4 w-4" />}
                  />
                  <KpiCard
                    title="Rata-rata Selisih Jadwal"
                    value={`${data.kpis.mean_delay_days ?? 0} hari`}
                    subtitle={`Median delay: ${data.kpis.median_delay_days ?? 0} hari · Negatif berarti tiba lebih awal dari jadwal`}
                    badge={`${data.kpis.total_vendors} Vendor`}
                    tone="sky"
                    icon={<Activity className="h-4 w-4" />}
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  <ChartCard
                    title="Tren Nilai Komoditas, Biaya Freight & Shipment OTD (2006–2015)"
                    subtitle="Perkembangan skala pengadaan ($M) dan keandalan jadwal (*2015 parsial hingga 14 Sep)"
                    badge="Tahunan"
                  >
                    <AnnualPerformanceChart data={data.trends.annual} />
                  </ChartCard>

                  <ChartCard
                    title="Perbandingan Biaya vs. Keandalan Antar-Moda Pengiriman"
                    subtitle="Moda Truck termurah per kg ($2,50/kg) namun OTD terendah (79,33%)"
                    badge="Kruskal-Wallis p = 4.4e-91"
                  >
                    <ModeTradeoffChart data={data.comparisons.by_shipment_mode} />
                  </ChartCard>
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  <ChartCard
                    title="Top 10 Negara berdasarkan Pengeluaran Freight (USD)"
                    subtitle="Nigeria menyerap 20,73% total biaya freight global ($14,27M)"
                    badge="Top 10"
                  >
                    <HorizontalRankingChart
                      data={data.comparisons.by_country_top12}
                      metricKey="total_freight_usd"
                      metricLabel="Total Freight (USD)"
                      color="#38bdf8"
                    />
                  </ChartCard>

                  <ChartCard
                    title="Ringkasan Jalur Pemenuhan × Moda Pengiriman (Shipment Grain)"
                    subtitle="Menunjukkan trade-off nyata antara tarif logistik dan ketepatan waktu"
                    badge="Matriks Operasional"
                  >
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="py-2 pr-2 font-medium">Jalur × Moda</th>
                            <th className="py-2 px-2 text-right font-medium">ASN</th>
                            <th className="py-2 px-2 text-right font-medium">Nilai ($M)</th>
                            <th className="py-2 px-2 text-right font-medium">Freight %</th>
                            <th className="py-2 px-2 text-right font-medium">$/Kg</th>
                            <th className="py-2 pl-2 text-right font-medium">OTD %</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {data.comparisons.mode_x_fulfill
                            .slice()
                            .sort((a, b) => b.commodity_value_usd - a.commodity_value_usd)
                            .map((r) => (
                              <tr key={`${r.fulfill_via}-${r.shipment_mode}`} className="hover:bg-slate-800/30">
                                <td className="py-2 pr-2 font-medium text-slate-200">
                                  {r.fulfill_via} · <span className="text-sky-300">{r.shipment_mode}</span>
                                </td>
                                <td className="py-2 px-2 text-right font-mono text-slate-300">
                                  {formatNumber(r.shipments)}
                                </td>
                                <td className="py-2 px-2 text-right font-mono text-slate-200">
                                  ${(r.commodity_value_usd / 1_000_000).toFixed(1)}M
                                </td>
                                <td className="py-2 px-2 text-right font-mono text-slate-300">
                                  {formatPct(r.freight_pct_covered_value)}
                                </td>
                                <td className="py-2 px-2 text-right font-mono text-slate-300">
                                  {r.median_freight_per_kg !== null ? `$${r.median_freight_per_kg.toFixed(2)}` : "—"}
                                </td>
                                <td className="py-2 pl-2 text-right font-mono font-semibold">
                                  <span
                                    className={
                                      r.on_time_rate_pct >= 90
                                        ? "text-emerald-400"
                                        : r.on_time_rate_pct >= 82
                                        ? "text-amber-300"
                                        : "text-rose-400"
                                    }
                                  >
                                    {formatPct(r.on_time_rate_pct)}
                                  </span>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </ChartCard>
                </div>
              </div>
            )}

            {/* Tab 2: Tren Kinerja */}
            {activeTab === "tren" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  <ChartCard
                    title="Tren Tahunan Nilai Komoditas, Freight & OTD (%)"
                    subtitle="Puncak nilai komoditas terjadi pada 2014 ($265,67M); OTD terendah terjadi pada 2011 (78,14%)"
                    badge="2006–2015*"
                  >
                    <AnnualPerformanceChart data={data.trends.annual} />
                  </ChartCard>
                  <ChartCard
                    title="Tren Kuartalan Pengeluaran Freight & Shipment OTD (%)"
                    subtitle="Fluktuasi kuartalan biaya freight ($M) dan keandalan pengiriman di 38 kuartal"
                    badge="Kuartalan"
                  >
                    <QuarterlyTrendChart data={data.trends.quarterly} />
                  </ChartCard>
                </div>

                <ChartCard
                  title="Tabel Ringkasan Kinerja Tahunan (2006–2015)"
                  subtitle="*Catatan: Tahun 2015 hanya mencakup pengiriman hingga 14 September 2015 (parsial)"
                  badge="Audit Tahunan"
                >
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400">
                          <th className="p-2.5 font-medium">Tahun</th>
                          <th className="p-2.5 text-right font-medium">Pengiriman (ASN)</th>
                          <th className="p-2.5 text-right font-medium">Nilai Komoditas</th>
                          <th className="p-2.5 text-right font-medium">Total Freight</th>
                          <th className="p-2.5 text-right font-medium">Median Freight</th>
                          <th className="p-2.5 text-right font-medium">Freight % Nilai</th>
                          <th className="p-2.5 text-right font-medium">Shipment OTD %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {data.trends.annual.map((row) => (
                          <tr key={row.year} className="hover:bg-slate-800/30">
                            <td className="p-2.5 font-semibold text-slate-200">
                              {row.year} {row.is_partial && <span className="text-amber-400">(Parsial)</span>}
                            </td>
                            <td className="p-2.5 text-right font-mono">{formatNumber(row.shipments)}</td>
                            <td className="p-2.5 text-right font-mono">{formatUSD(row.commodity_value_usd)}</td>
                            <td className="p-2.5 text-right font-mono">{formatUSD(row.total_freight_usd)}</td>
                            <td className="p-2.5 text-right font-mono">{formatUSD(row.median_freight_usd)}</td>
                            <td className="p-2.5 text-right font-mono">{formatPct(row.freight_pct_covered_value)}</td>
                            <td className="p-2.5 text-right font-mono font-semibold text-emerald-400">
                              {formatPct(row.on_time_rate_pct)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </ChartCard>
              </div>
            )}

            {/* Tab 3: Segmen & Rute */}
            {activeTab === "segmen" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  <ChartCard
                    title="Top 10 Negara berdasarkan Nilai Komoditas (USD)"
                    subtitle="10 negara teratas mencakup 83,52% dari total nilai pengadaan global"
                    badge="Negara"
                  >
                    <HorizontalRankingChart
                      data={data.comparisons.by_country_top12}
                      metricKey="commodity_value_usd"
                      metricLabel="Nilai Komoditas (USD)"
                      color="#38bdf8"
                    />
                  </ChartCard>

                  <ChartCard
                    title="Top 10 Vendor berdasarkan Total Biaya Freight (USD)"
                    subtitle="Perbandingan beban logistik antar pemasok utama"
                    badge="Vendor"
                  >
                    <HorizontalRankingChart
                      data={data.comparisons.by_vendor_top12}
                      metricKey="total_freight_usd"
                      metricLabel="Total Freight (USD)"
                      color="#818cf8"
                    />
                  </ChartCard>
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  <ChartCard
                    title="Kinerja per Grup Produk (ARV vs HRDT & Lainnya)"
                    subtitle="HRDT mencatat intensitas freight 8,76% (2,26× ARV sebesar 3,87%) dengan OTD 93,02%"
                    badge="Produk"
                  >
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="py-2 font-medium">Produk</th>
                            <th className="py-2 text-right font-medium">ASN</th>
                            <th className="py-2 text-right font-medium">Nilai ($M)</th>
                            <th className="py-2 text-right font-medium">Freight ($M)</th>
                            <th className="py-2 text-right font-medium">Freight %</th>
                            <th className="py-2 text-right font-medium">$/Kg</th>
                            <th className="py-2 text-right font-medium">OTD %</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {data.comparisons.by_product_group.map((r) => (
                            <tr key={r.name}>
                              <td className="py-2 font-semibold text-sky-300">{r.name}</td>
                              <td className="py-2 text-right font-mono">{formatNumber(r.shipments)}</td>
                              <td className="py-2 text-right font-mono">
                                ${((r.commodity_value_usd ?? 0) / 1_000_000).toFixed(2)}M
                              </td>
                              <td className="py-2 text-right font-mono">
                                ${((r.total_freight_usd ?? 0) / 1_000_000).toFixed(2)}M
                              </td>
                              <td className="py-2 text-right font-mono">{formatPct(r.freight_to_covered_value_pct)}</td>
                              <td className="py-2 text-right font-mono">
                                {r.median_freight_per_kg !== null ? `$${r.median_freight_per_kg.toFixed(2)}` : "—"}
                              </td>
                              <td className="py-2 text-right font-mono text-emerald-400">
                                {formatPct(r.on_time_rate_pct)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </ChartCard>

                  <ChartCard
                    title="Kinerja per Ketentuan Incoterms Vendor"
                    subtitle="EXW menyerap $28,25M freight eksplisit; DDP sering menyertakan freight pada harga barang"
                    badge="Incoterms"
                  >
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="py-2 font-medium">Incoterm</th>
                            <th className="py-2 text-right font-medium">ASN</th>
                            <th className="py-2 text-right font-medium">ASN Freight</th>
                            <th className="py-2 text-right font-medium">Total Freight</th>
                            <th className="py-2 text-right font-medium">Freight %</th>
                            <th className="py-2 text-right font-medium">OTD %</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {data.comparisons.by_inco_term.map((r) => (
                            <tr key={r.name}>
                              <td className="py-2 font-semibold text-slate-200">{r.name}</td>
                              <td className="py-2 text-right font-mono">{formatNumber(r.shipments)}</td>
                              <td className="py-2 text-right font-mono">{formatNumber(r.shipments_with_freight)}</td>
                              <td className="py-2 text-right font-mono">{formatCompactUSD(r.total_freight_usd)}</td>
                              <td className="py-2 text-right font-mono">{formatPct(r.freight_to_covered_value_pct)}</td>
                              <td className="py-2 text-right font-mono text-emerald-400">
                                {formatPct(r.on_time_rate_pct)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </ChartCard>
                </div>
              </div>
            )}

            {/* Tab 4: Distribusi & Statistik */}
            {activeTab === "distribusi" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  <ChartCard
                    title="Distribusi Selisih Jadwal Pengiriman (Delay Buckets)"
                    subtitle="Sebaran ketepatan waktu ASN: lebih awal, tepat hari jadwal (0d), hingga terlambat >30 hari"
                    badge="Keterlambatan"
                  >
                    <DelayBucketChart data={data.distributions.delay_buckets} />
                  </ChartCard>

                  <ChartCard
                    title="Distribusi Biaya Freight per Pengiriman (Histogram)"
                    subtitle="Distribusi sangat right-skewed (median $5.869,66 vs mean $11.103,23)"
                    badge="n = 6.198 ASN"
                  >
                    <FreightHistogramChart data={data.distributions.freight_histogram} />
                  </ChartCard>
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  <ChartCard
                    title="Hubungan Berat Muatan (kg) vs. Biaya Freight (USD) per Moda"
                    subtitle="Sampel representatif (≤100 ton) · Korelasi Spearman keseluruhan ρ = 0,7423 (p < 0,0001)"
                    badge="Scatter Plot"
                  >
                    <WeightFreightScatter data={data.distributions.scatter_weight_vs_freight} />
                  </ChartCard>

                  <ChartCard
                    title="Matriks Korelasi Spearman & Hasil Uji Statistik Non-Parametrik"
                    subtitle="Berat & nilai komoditas berkorelasi kuat dengan freight, tetapi tidak dengan keterlambatan"
                    badge="Uji Hipotesis"
                  >
                    <CorrelationHeatmap
                      spearman={data.correlations.spearman}
                      n={data.correlations.n_complete_shipments}
                    />
                    <div className="mt-4 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                      <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                        <div className="text-slate-400">Kruskal-Wallis (Freight ~ Moda)</div>
                        <div className="mt-0.5 font-mono font-semibold text-emerald-400">
                          H = {data.statistics.kruskal_freight_by_shipment_mode.statistic} · Signifikan
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                        <div className="text-slate-400">Chi-Square (OTD ~ Jalur Pemenuhan)</div>
                        <div className="mt-0.5 font-mono font-semibold text-emerald-400">
                          χ² = {data.statistics.chi2_ontime_by_fulfill_via_shipment.chi2} · Signifikan
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                        <div className="text-slate-400">Chi-Square (OTD ~ Moda)</div>
                        <div className="mt-0.5 font-mono font-semibold text-emerald-400">
                          χ² = {data.statistics.chi2_ontime_by_shipment_mode_shipment.chi2} · Signifikan
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                        <div className="text-slate-400">Mann-Whitney (Freight ~ Jalur)</div>
                        <div className="mt-0.5 font-mono font-semibold text-amber-300">
                          p = {data.statistics.mannwhitney_freight_by_fulfill_via.p_value} · Tidak Signifikan
                        </div>
                      </div>
                    </div>
                  </ChartCard>
                </div>
              </div>
            )}

            {/* Tab 5: Detail Data */}
            {activeTab === "detail" && <ShipmentsTable apiBase={API_BASE} filters={filters} />}

            {/* Tab 6: Insights & Rekomendasi */}
            {activeTab === "insights" && <InsightsView data={data} />}
          </>
        )}

        <footer className="mt-8 border-t border-slate-800/80 pt-4 text-[11px] text-slate-500">
          Sumber Data: Supply_Chain_Shipment_Pricing_Dataset.csv (Mei 2006 – Sep 2015) · Analisis oleh Yohanes Dimas Pratama · Seluruh metrik biaya freight dihitung pada tingkat pengiriman unik (ASN/DN) untuk menghindari double counting.
        </footer>
      </main>
    </div>
  );
}
