"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpDown, Download, Search } from "lucide-react";
import { formatNumber, formatPct, formatUSD } from "@/lib/format";
import type { FilterState, ShipmentRow } from "@/lib/types";

interface ShipmentsTableProps {
  apiBase: string;
  filters: FilterState;
}

export function ShipmentsTable({ apiBase, filters }: ShipmentsTableProps) {
  const [rows, setRows] = useState<ShipmentRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState("All");
  const [sortBy, setSortBy] = useState("delivered_to_client_date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [filters, search, deliveryStatus]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      page_size: "15",
      sort_by: sortBy,
      sort_dir: sortDir,
      fulfill_via: filters.fulfill_via,
      shipment_mode: filters.shipment_mode,
      product_group: filters.product_group,
      country: filters.country,
      delivery_status: deliveryStatus,
    });
    if (filters.year_from) params.set("year_from", String(filters.year_from));
    if (filters.year_to) params.set("year_to", String(filters.year_to));
    if (search.trim()) params.set("search", search.trim());

    setLoading(true);
    fetch(`${apiBase}/api/shipments?${params.toString()}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        setRows(data.rows ?? []);
        setTotal(data.total ?? 0);
        setTotalPages(data.total_pages ?? 1);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [apiBase, filters, page, search, deliveryStatus, sortBy, sortDir]);

  const toggleSort = (col: string) => {
    if (sortBy === col) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir("desc");
    }
  };

  const exportUrl = () => {
    const params = new URLSearchParams({
      fulfill_via: filters.fulfill_via,
      shipment_mode: filters.shipment_mode,
      product_group: filters.product_group,
      country: filters.country,
      delivery_status: deliveryStatus,
    });
    if (filters.year_from) params.set("year_from", String(filters.year_from));
    if (filters.year_to) params.set("year_to", String(filters.year_to));
    return `${apiBase}/api/shipments/export?${params.toString()}`;
  };

  const statusBadge = (st: string, delay: number) => {
    if (st === "Late") {
      return (
        <span className="inline-flex items-center rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-300">
          Terlambat (+{delay}h)
        </span>
      );
    }
    if (st === "Early") {
      return (
        <span className="inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-300">
          Lebih Awal ({delay}h)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
        Tepat Jadwal (0h)
      </span>
    );
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-100">
            Rincian Pengiriman Unik (ASN / Delivery Note)
          </h3>
          <p className="text-xs text-slate-400">
            Menampilkan {formatNumber(total)} pengiriman teragregasi sesuai filter aktif
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari ASN, PO, Negara, Vendor..."
              className="rounded-lg border border-slate-700 bg-slate-900 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <select
            value={deliveryStatus}
            onChange={(e) => setDeliveryStatus(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            <option value="All">Semua Status Jadwal</option>
            <option value="On-Time">Tepat Jadwal (On-Time)</option>
            <option value="Early">Lebih Awal (Early)</option>
            <option value="Late">Terlambat (Late)</option>
          </select>

          <a
            href={exportUrl()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-300 transition hover:bg-sky-500/25"
          >
            <Download className="h-3.5 w-3.5" />
            Ekspor CSV
          </a>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400">
              <th className="p-2.5 font-medium">ASN / DN</th>
              <th className="cursor-pointer p-2.5 font-medium hover:text-slate-200" onClick={() => toggleSort("country")}>
                <span className="inline-flex items-center gap-1">Negara <ArrowUpDown className="h-3 w-3" /></span>
              </th>
              <th className="p-2.5 font-medium">Jalur / Moda</th>
              <th className="p-2.5 font-medium">Produk & Vendor</th>
              <th className="cursor-pointer p-2.5 font-medium hover:text-slate-200" onClick={() => toggleSort("delivered_to_client_date")}>
                <span className="inline-flex items-center gap-1">Tgl Diterima <ArrowUpDown className="h-3 w-3" /></span>
              </th>
              <th className="cursor-pointer p-2.5 text-right font-medium hover:text-slate-200" onClick={() => toggleSort("shipment_total_value_usd")}>
                <span className="inline-flex items-center justify-end gap-1">Nilai (USD) <ArrowUpDown className="h-3 w-3" /></span>
              </th>
              <th className="cursor-pointer p-2.5 text-right font-medium hover:text-slate-200" onClick={() => toggleSort("shipment_freight_usd")}>
                <span className="inline-flex items-center justify-end gap-1">Freight (USD) <ArrowUpDown className="h-3 w-3" /></span>
              </th>
              <th className="cursor-pointer p-2.5 text-right font-medium hover:text-slate-200" onClick={() => toggleSort("freight_pct_of_value")}>
                <span className="inline-flex items-center justify-end gap-1">Freight % <ArrowUpDown className="h-3 w-3" /></span>
              </th>
              <th className="cursor-pointer p-2.5 text-right font-medium hover:text-slate-200" onClick={() => toggleSort("delivery_delay_days")}>
                <span className="inline-flex items-center justify-end gap-1">Status Jadwal <ArrowUpDown className="h-3 w-3" /></span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {loading ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-slate-400">
                  Memuat data pengiriman...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-slate-400">
                  Tidak ada pengiriman yang cocok dengan kriteria pencarian/filter.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.asn_dn_num} className="transition-colors hover:bg-slate-800/35">
                  <td className="p-2.5 font-mono font-medium text-sky-300">
                    <div>{r.asn_dn_num}</div>
                    <div className="text-[10px] text-slate-500">{r.shipment_line_count} line</div>
                  </td>
                  <td className="p-2.5 text-slate-200">{r.country}</td>
                  <td className="p-2.5">
                    <div className="text-slate-200">{r.fulfill_via}</div>
                    <div className="text-[11px] text-slate-400">{r.shipment_mode} · {r.vendor_inco_term}</div>
                  </td>
                  <td className="max-w-[230px] p-2.5">
                    <div className="font-medium text-slate-200">{r.primary_product_group}</div>
                    <div className="truncate text-[11px] text-slate-400" title={r.primary_vendor}>
                      {r.primary_vendor}
                    </div>
                  </td>
                  <td className="p-2.5 font-mono text-slate-300">{r.delivered_to_client_date}</td>
                  <td className="p-2.5 text-right font-mono text-slate-200">
                    {formatUSD(r.shipment_total_value_usd)}
                  </td>
                  <td className="p-2.5 text-right font-mono">
                    {r.shipment_freight_usd !== null ? (
                      <span className="text-slate-100">{formatUSD(r.shipment_freight_usd)}</span>
                    ) : (
                      <span className="text-[11px] text-amber-400/90">{r.freight_cost_status}</span>
                    )}
                  </td>
                  <td className="p-2.5 text-right font-mono text-slate-300">
                    {formatPct(r.freight_pct_of_value)}
                  </td>
                  <td className="p-2.5 text-right">
                    {statusBadge(r.delivery_status, r.delivery_delay_days)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-400">
        <span>
          Halaman <strong className="text-slate-200">{page}</strong> dari{" "}
          <strong className="text-slate-200">{totalPages}</strong>
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1 text-slate-200 disabled:opacity-40"
          >
            Sebelumnya
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1 text-slate-200 disabled:opacity-40"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
}
