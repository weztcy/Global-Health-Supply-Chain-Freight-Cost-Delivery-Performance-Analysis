import React from "react";
import { AlertTriangle, CheckCircle2, Info, Lightbulb } from "lucide-react";
import type { DashboardResponse } from "@/lib/types";
import { formatPct, formatUSD } from "@/lib/format";

export function InsightsView({ data }: { data: DashboardResponse }) {
  const insights = [
    {
      title: "1. Trade-Off Biaya vs. Keandalan Jalur From RDC & Direct Drop",
      tone: "sky",
      detail:
        "Jalur From RDC menangani 66,69% nilai komoditas ($1,085B) dengan intensitas freight setengah lebih hemat (3,41% dari nilai terlindungi; median $5,05/kg), tetapi hanya mencapai Shipment OTD 83,84% (556 ASN terlambat). Sebaliknya, Direct Drop ($542,21M) mengeluarkan biaya 6,82% (median $10,12/kg) namun mencapai Shipment OTD 93,09% (χ² = 147,64, p = 5,70e-34).",
    },
    {
      title: "2. Bottleneck Utama: Kombinasi From RDC + Truck & Direct Drop + Ocean",
      tone: "rose",
      detail:
        "Kombinasi From RDC + Truck memindahkan nilai tunggal terbesar ($578,47M; 1.222 ASN) pada tarif ekonomis ($2,50/kg), namun mencatat Shipment OTD terendah sebesar 76,35%. Di jalur laut, Direct Drop + Ocean (322 ASN) mencatat OTD 80,43% dengan rata-rata selisih keterlambatan +6,88 hari.",
    },
    {
      title: "3. Konsentrasi Biaya Freight pada Moda Air & Paket Diagnostik HRDT",
      tone: "amber",
      detail:
        "Moda Air menyerap 62,54% total anggaran freight ($43,04M) dengan OTD tertinggi di kelas volume besar (91,46%). Dari sisi produk, HRDT hanya menyumbang 13,11% nilai komoditas ($213,34M) tetapi menyerap 25,56% anggaran freight ($17,59M; rasio 8,76% atau 2,26× intensitas ARV sebesar 3,87%). Empat dari lima tagihan freight tertinggi ($152K–$289K) adalah pengiriman udara Direct Drop HRDT.",
    },
    {
      title: "4. Konsentrasi Geografis & Disparitas Kinerja Vendor",
      tone: "emerald",
      detail:
        "Sepuluh negara teratas menyerap 79,61% biaya freight (Nigeria saja $14,27M / 20,73%). Negara dengan OTD terendah (>=30 ASN) adalah Burundi (70,49%), Congo DRC (78,76%, rasio freight 15,89%), dan South Africa (80,90%). Di sisi vendor, MYLAN (99,20% OTD) dan HETERO (98,99% OTD) menjadi benchmark tinggi dibandingkan Aurobindo (82,99% OTD) maupun SHANGHAI KEHUA KHB (rasio freight 32,54%).",
    },
  ];

  const recommendations = [
    {
      priority: "P1 — Tinggi",
      action:
        "Audit SLA, perencanaan kapasitas, dan buffer lead time khusus pada koridor From RDC + Truck (terutama menuju Burundi, DRC, South Africa, dan Mozambique).",
      target: "Menaikkan OTD From RDC + Truck dari 76,35% mendekati ≥85% tanpa menghilangkan keunggulan tarif darat ($2,50/kg).",
      kpi: "Shipment OTD % & Mean Delay Days per koridor RDC–Truck",
    },
    {
      priority: "P1 — Tinggi",
      action:
        "Konsolidasi pengiriman HRDT & evaluasi kontrak Air Charter / Ocean terencana untuk destinasi berbiaya udara ekstrem (Rwanda, Kenya, Ethiopia) dan vendor KHB (32,54% freight/value).",
      target: "Menekan rasio freight-to-value HRDT dari 8,76% ke kisaran 6,5%–7,0%.",
      kpi: "Freight % of Value HRDT & Median Freight/kg",
    },
    {
      priority: "P2 — Menengah",
      action:
        "Terapkan vendor scorecard berbasis OTD & freight intensity dalam negosiasi kontrak tahunan; perluas praktik penjadwalan vendor benchmark (MYLAN, HETERO) ke vendor berisiko (Aurobindo, Orgenics).",
      target: "Mengurangi variansi keterlambatan vendor utama dan memperbaiki prediktabilitas Direct Drop.",
      kpi: "Vendor OTD % & Mean Delay When Late",
    },
    {
      priority: "P2 — Menengah",
      action:
        "Standardisasi pencatatan biaya freight & berat agar item berstatus 'Included in Commodity Cost' / 'Invoiced Separately' memiliki komponen biaya logistik terurai untuk audit total landed cost.",
      target: "Meningkatkan cakupan biaya freight numerik dari 88,17% menjadi ≥98% ASN.",
      kpi: "% ASN dengan Freight Numerik Terpisah",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {insights.map((ins) => (
          <div
            key={ins.title}
            className="rounded-xl border border-slate-800 bg-[#0f172a] p-5"
          >
            <div className="flex items-start gap-3">
              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <div>
                <h4 className="text-sm font-semibold text-slate-100">{ins.title}</h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{ins.detail}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-5">
        <div className="mb-4 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          <h3 className="text-base font-semibold text-slate-100">
            Rekomendasi Strategis & Rencana Aksi Prioritas
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/70 text-slate-400">
                <th className="p-3 font-medium">Prioritas</th>
                <th className="p-3 font-medium">Rekomendasi Aksi</th>
                <th className="p-3 font-medium">Dampak yang Diharapkan</th>
                <th className="p-3 font-medium">Indikator Pemantauan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {recommendations.map((rec) => (
                <tr key={rec.action} className="hover:bg-slate-800/30">
                  <td className="whitespace-nowrap p-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        rec.priority.startsWith("P1")
                          ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                          : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      {rec.priority}
                    </span>
                  </td>
                  <td className="p-3 leading-relaxed text-slate-200">{rec.action}</td>
                  <td className="p-3 leading-relaxed text-slate-300">{rec.target}</td>
                  <td className="p-3 font-medium text-sky-300">{rec.kpi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-5">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <h4 className="text-sm font-semibold text-slate-100">
              Top 5 Pengiriman dengan Biaya Freight Tertinggi (ASN)
            </h4>
          </div>
          <div className="space-y-2 text-xs">
            {data.diagnostics.top_freight_shipments.slice(0, 5).map((s) => (
              <div
                key={s.asn_dn_num}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2"
              >
                <div>
                  <span className="font-mono font-semibold text-sky-300">{s.asn_dn_num}</span>{" "}
                  <span className="text-slate-200">· {s.country}</span>
                  <div className="text-[11px] text-slate-400">
                    {s.primary_product_group} · {s.fulfill_via} ({s.shipment_mode})
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="font-semibold text-slate-100">{formatUSD(s.shipment_freight_usd)}</div>
                  <div className="text-[11px] text-amber-300">
                    {formatPct(s.freight_pct_of_value)} dari nilai
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-5">
          <div className="mb-3 flex items-center gap-2">
            <Info className="h-4 w-4 text-sky-400" />
            <h4 className="text-sm font-semibold text-slate-100">
              Definisi Metrik, Asumsi & Batasan Data
            </h4>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
            <li>
              <strong className="text-slate-100">Granularitas Biaya Freight:</strong> Dihitung
              eksklusif pada tingkat pengiriman unik (<code>7.030 ASN/DN</code>) melalui{" "}
              <code>first_line_designation = True</code> untuk mencegah <em>double counting</em> pada
              2.445 baris referensi silang.
            </li>
            <li>
              <strong className="text-slate-100">Cakupan Biaya Numerik:</strong> Sebanyak{" "}
              <code>6.198</code> ASN memiliki biaya numerik ($68,82M atas nilai komoditas $1,519B =
              4,53%); sisa <code>593</code> ASN berstatus <em>Included in Commodity Cost</em> dan{" "}
              <code>239</code> ASN <em>Invoiced Separately</em> tidak diimputasi nol.
            </li>
            <li>
              <strong className="text-slate-100">Periode Parsial 2015:</strong> Data pengiriman
              2015 berakhir pada <code>2015-09-14</code> (997 baris / 555 ASN), sehingga total tahunan
              2015 tidak setara 12 bulan penuh.
            </li>
            <li>
              <strong className="text-slate-100">Kehati-hatian Kausal:</strong> Seluruh uji
              statistik (Kruskal-Wallis, Mann-Whitney U, Chi-Square, Spearman) membuktikan asosiasi
              statistik, bukan kausalitas tunggal.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
