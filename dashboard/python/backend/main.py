"""
FastAPI Backend for Global Health Supply Chain Freight Cost & Delivery Performance Analysis
Exposes validated, filterable shipment-level and line-item analytical endpoints.
"""

from __future__ import annotations

import io
import json
from functools import lru_cache
from pathlib import Path
from typing import Any, Optional

import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse


PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
DATASET_DIR = PROJECT_ROOT / "dataset"
SUMMARY_JSON = PROJECT_ROOT / "scripts" / "outputs" / "analysis_summary.json"
SHIPMENT_CSV = DATASET_DIR / "Supply_Chain_Shipments_Aggregated_transformed.csv"
LINE_CSV = DATASET_DIR / "Supply_Chain_Shipment_Pricing_Dataset_transformed.csv"

app = FastAPI(
    title="Global Health Supply Chain Freight Cost & Delivery Performance API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@lru_cache(maxsize=1)
def load_data() -> tuple[pd.DataFrame, pd.DataFrame, dict[str, Any]]:
    if not SHIPMENT_CSV.exists() or not LINE_CSV.exists() or not SUMMARY_JSON.exists():
        raise FileNotFoundError("Transformed datasets or analysis_summary.json not found. Run scripts/analysis.py first.")
    ship_df = pd.read_csv(SHIPMENT_CSV, low_memory=False)
    line_df = pd.read_csv(LINE_CSV, low_memory=False)
    with open(SUMMARY_JSON, encoding="utf-8") as f:
        summary = json.load(f)
    return ship_df, line_df, summary


def _apply_filters(
    ship_df: pd.DataFrame,
    line_df: pd.DataFrame,
    year_from: Optional[int],
    year_to: Optional[int],
    fulfill_via: Optional[str],
    shipment_mode: Optional[str],
    product_group: Optional[str],
    country: Optional[str],
) -> tuple[pd.DataFrame, pd.DataFrame]:
    s = ship_df
    l = line_df
    if year_from is not None:
        s = s[s["delivered_year"] >= year_from]
        l = l[l["delivered_year"] >= year_from]
    if year_to is not None:
        s = s[s["delivered_year"] <= year_to]
        l = l[l["delivered_year"] <= year_to]
    if fulfill_via and fulfill_via != "All":
        s = s[s["fulfill_via"] == fulfill_via]
        l = l[l["fulfill_via"] == fulfill_via]
    if shipment_mode and shipment_mode != "All":
        s = s[s["shipment_mode"] == shipment_mode]
        l = l[l["shipment_mode"] == shipment_mode]
    if product_group and product_group != "All":
        s = s[s["primary_product_group"] == product_group]
        l = l[l["product_group"] == product_group]
    if country and country != "All":
        s = s[s["country"] == country]
        l = l[l["country"] == country]
    return s, l


def _safe_float(val: Any, digits: int = 2) -> Optional[float]:
    if val is None or pd.isna(val) or np.isinf(val):
        return None
    return round(float(val), digits)


def _group_table(s: pd.DataFrame, col: str, top_n: Optional[int] = None) -> list[dict[str, Any]]:
    if s.empty:
        return []
    sf = s[s["shipment_freight_usd"].notna()]
    g = s.groupby(col).agg(
        shipments=("asn_dn_num", "count"),
        line_items=("shipment_line_count", "sum"),
        commodity_value_usd=("shipment_total_value_usd", "sum"),
        total_freight_usd=("shipment_freight_usd", "sum"),
        median_freight_usd=("shipment_freight_usd", "median"),
        median_freight_pct=("freight_pct_of_value", "median"),
        median_freight_per_kg=("freight_per_kg_usd", "median"),
        on_time_rate_pct=("is_on_time", lambda x: x.mean() * 100),
        mean_delay_days=("delivery_delay_days", "mean"),
        late_shipments=("is_on_time", lambda x: int((~x).sum())),
        shipments_with_freight=("shipment_freight_usd", lambda x: int(x.notna().sum())),
    )
    gf = sf.groupby(col).agg(covered_value_usd=("shipment_total_value_usd", "sum"))
    merged = g.join(gf, how="left").reset_index()
    merged["freight_to_covered_value_pct"] = np.where(
        merged["covered_value_usd"] > 0,
        merged["total_freight_usd"] / merged["covered_value_usd"] * 100,
        np.nan,
    )
    merged = merged.sort_values("commodity_value_usd", ascending=False)
    if top_n is not None:
        merged = merged.head(top_n)
    out = []
    for _, row in merged.iterrows():
        out.append({
            "name": str(row[col]),
            "shipments": int(row["shipments"]),
            "line_items": int(row["line_items"]),
            "commodity_value_usd": _safe_float(row["commodity_value_usd"]),
            "total_freight_usd": _safe_float(row["total_freight_usd"]),
            "median_freight_usd": _safe_float(row["median_freight_usd"]),
            "median_freight_pct": _safe_float(row["median_freight_pct"]),
            "median_freight_per_kg": _safe_float(row["median_freight_per_kg"]),
            "freight_to_covered_value_pct": _safe_float(row["freight_to_covered_value_pct"]),
            "on_time_rate_pct": _safe_float(row["on_time_rate_pct"]),
            "mean_delay_days": _safe_float(row["mean_delay_days"]),
            "late_shipments": int(row["late_shipments"]),
            "shipments_with_freight": int(row["shipments_with_freight"]),
        })
    return out


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/metadata")
def get_metadata() -> dict[str, Any]:
    ship_df, _, summary = load_data()
    return {
        "project_title": summary["metadata"]["project_title"],
        "date_range": {
            "min": summary["kpis"]["date_range_delivered_min"],
            "max": summary["kpis"]["date_range_delivered_max"],
        },
        "filters": {
            "years": sorted([int(y) for y in ship_df["delivered_year"].dropna().unique()]),
            "fulfill_via": sorted(ship_df["fulfill_via"].dropna().unique().tolist()),
            "shipment_mode": sorted(ship_df["shipment_mode"].dropna().unique().tolist()),
            "product_group": sorted(ship_df["primary_product_group"].dropna().unique().tolist()),
            "countries": sorted(ship_df["country"].dropna().unique().tolist()),
        },
    }


@app.get("/api/dashboard")
def get_dashboard(
    year_from: Optional[int] = Query(default=None, ge=2006, le=2015),
    year_to: Optional[int] = Query(default=None, ge=2006, le=2015),
    fulfill_via: Optional[str] = Query(default="All"),
    shipment_mode: Optional[str] = Query(default="All"),
    product_group: Optional[str] = Query(default="All"),
    country: Optional[str] = Query(default="All"),
) -> dict[str, Any]:
    if year_from and year_to and year_from > year_to:
        raise HTTPException(status_code=400, detail="year_from cannot exceed year_to")

    ship_df, line_df, summary = load_data()
    s, l = _apply_filters(ship_df, line_df, year_from, year_to, fulfill_via, shipment_mode, product_group, country)

    if s.empty:
        return {
            "empty": True,
            "kpis": {},
            "trends": {"annual": [], "quarterly": []},
            "comparisons": {},
            "distributions": {},
            "statistics": summary["statistical_tests"],
            "correlations": summary["correlations"],
        }

    sf = s[s["shipment_freight_usd"].notna()]
    sfw = s[(s["shipment_freight_usd"].notna()) & (s["shipment_weight_kg"] > 0)]

    kpis = {
        "total_shipments": int(len(s)),
        "total_line_items": int(len(l)),
        "total_countries": int(s["country"].nunique()),
        "total_vendors": int(s["primary_vendor"].nunique()),
        "total_commodity_value_usd": _safe_float(s["shipment_total_value_usd"].sum()),
        "total_freight_usd": _safe_float(sf["shipment_freight_usd"].sum()),
        "total_insurance_usd": _safe_float(s["shipment_total_insurance_usd"].sum()),
        "shipments_with_freight": int(len(sf)),
        "freight_pct_covered_value": _safe_float(
            sf["shipment_freight_usd"].sum() / sf["shipment_total_value_usd"].sum() * 100
            if not sf.empty and sf["shipment_total_value_usd"].sum() > 0 else None
        ),
        "median_freight_usd": _safe_float(sf["shipment_freight_usd"].median()),
        "median_freight_pct": _safe_float(sf["freight_pct_of_value"].median()),
        "median_freight_per_kg": _safe_float(sfw["freight_per_kg_usd"].median()),
        "on_time_rate_shipment_pct": _safe_float(s["is_on_time"].mean() * 100),
        "on_time_rate_line_pct": _safe_float(l["is_on_time"].mean() * 100 if not l.empty else None),
        "late_shipments": int((~s["is_on_time"]).sum()),
        "mean_delay_days": _safe_float(s["delivery_delay_days"].mean()),
        "median_delay_days": _safe_float(s["delivery_delay_days"].median()),
        "date_min": str(s["delivered_to_client_date"].min()),
        "date_max": str(s["delivered_to_client_date"].max()),
    }

    # Annual trend
    annual = []
    for y, grp in s.groupby("delivered_year"):
        gf = grp[grp["shipment_freight_usd"].notna()]
        annual.append({
            "year": int(y),
            "is_partial": bool(y == 2015),
            "shipments": int(len(grp)),
            "commodity_value_usd": _safe_float(grp["shipment_total_value_usd"].sum()),
            "total_freight_usd": _safe_float(gf["shipment_freight_usd"].sum()),
            "freight_pct_covered_value": _safe_float(
                gf["shipment_freight_usd"].sum() / gf["shipment_total_value_usd"].sum() * 100
                if not gf.empty and gf["shipment_total_value_usd"].sum() > 0 else None
            ),
            "on_time_rate_pct": _safe_float(grp["is_on_time"].mean() * 100),
            "median_freight_usd": _safe_float(gf["shipment_freight_usd"].median()),
        })
    annual.sort(key=lambda r: r["year"])

    # Quarterly trend
    quarterly = []
    for q, grp in s.groupby("delivered_quarter"):
        gf = grp[grp["shipment_freight_usd"].notna()]
        quarterly.append({
            "quarter": str(q),
            "shipments": int(len(grp)),
            "commodity_value_usd": _safe_float(grp["shipment_total_value_usd"].sum()),
            "total_freight_usd": _safe_float(gf["shipment_freight_usd"].sum()),
            "on_time_rate_pct": _safe_float(grp["is_on_time"].mean() * 100),
        })
    quarterly.sort(key=lambda r: r["quarter"])

    # Mode x Fulfill matrix
    mxf = []
    for (fv, sm), grp in s.groupby(["fulfill_via", "shipment_mode"]):
        gf = grp[grp["shipment_freight_usd"].notna()]
        mxf.append({
            "fulfill_via": str(fv),
            "shipment_mode": str(sm),
            "shipments": int(len(grp)),
            "commodity_value_usd": _safe_float(grp["shipment_total_value_usd"].sum()),
            "total_freight_usd": _safe_float(gf["shipment_freight_usd"].sum()),
            "median_freight_per_kg": _safe_float(grp["freight_per_kg_usd"].median()),
            "freight_pct_covered_value": _safe_float(
                gf["shipment_freight_usd"].sum() / gf["shipment_total_value_usd"].sum() * 100
                if not gf.empty and gf["shipment_total_value_usd"].sum() > 0 else None
            ),
            "on_time_rate_pct": _safe_float(grp["is_on_time"].mean() * 100),
            "mean_delay_days": _safe_float(grp["delivery_delay_days"].mean()),
        })

    # Delay bucket distribution (ordered)
    bucket_order = [
        "Early (>14d)",
        "Early (1-14d)",
        "Exact On-Time (0d)",
        "Late (1-7d)",
        "Late (8-30d)",
        "Late (>30d)",
    ]
    b_grp = s.groupby("delay_bucket").agg(
        shipments=("asn_dn_num", "count"),
        commodity_value_usd=("shipment_total_value_usd", "sum"),
    )
    delay_buckets = [
        {
            "bucket": b,
            "shipments": int(b_grp.loc[b, "shipments"]) if b in b_grp.index else 0,
            "commodity_value_usd": _safe_float(b_grp.loc[b, "commodity_value_usd"]) if b in b_grp.index else 0.0,
        }
        for b in bucket_order
    ]

    # Freight cost histogram bins
    freight_bins = [0, 1000, 2500, 5000, 10000, 20000, 50000, 1e9]
    freight_labels = ["<$1K", "$1K-2.5K", "$2.5K-5K", "$5K-10K", "$10K-20K", "$20K-50K", ">$50K"]
    freight_hist = []
    if not sf.empty:
        binned = pd.cut(sf["shipment_freight_usd"], bins=freight_bins, labels=freight_labels)
        vc = binned.value_counts().reindex(freight_labels, fill_value=0)
        freight_hist = [{"bin": lbl, "shipments": int(vc[lbl])} for lbl in freight_labels]

    # Freight cost status mix
    f_status = [
        {
            "status": str(st),
            "shipments": int(len(grp)),
            "commodity_value_usd": _safe_float(grp["shipment_total_value_usd"].sum()),
        }
        for st, grp in s.groupby("freight_cost_status")
    ]

    # Representative scatter sample (up to 350 points, deterministic seed)
    scatter_df = sfw[sfw["shipment_weight_kg"] <= 100000]
    if len(scatter_df) > 350:
        scatter_df = scatter_df.sample(n=350, random_state=42)
    scatter_points = [
        {
            "asn_dn_num": str(r["asn_dn_num"]),
            "country": str(r["country"]),
            "shipment_mode": str(r["shipment_mode"]),
            "fulfill_via": str(r["fulfill_via"]),
            "weight_kg": _safe_float(r["shipment_weight_kg"], 1),
            "freight_usd": _safe_float(r["shipment_freight_usd"], 2),
            "value_usd": _safe_float(r["shipment_total_value_usd"], 2),
            "delay_days": int(r["delivery_delay_days"]),
        }
        for _, r in scatter_df.iterrows()
    ]

    return {
        "empty": False,
        "kpis": kpis,
        "trends": {
            "annual": annual,
            "quarterly": quarterly,
        },
        "comparisons": {
            "by_shipment_mode": _group_table(s, "shipment_mode"),
            "by_fulfill_via": _group_table(s, "fulfill_via"),
            "by_product_group": _group_table(s, "primary_product_group"),
            "by_inco_term": _group_table(s, "vendor_inco_term"),
            "by_country_top12": _group_table(s, "country", top_n=12),
            "by_vendor_top12": _group_table(s, "primary_vendor", top_n=12),
            "mode_x_fulfill": mxf,
        },
        "distributions": {
            "delay_buckets": delay_buckets,
            "freight_histogram": freight_hist,
            "freight_status_mix": f_status,
            "scatter_weight_vs_freight": scatter_points,
        },
        "statistics": summary["statistical_tests"],
        "correlations": summary["correlations"],
        "diagnostics": summary["diagnostics"],
    }


@app.get("/api/shipments")
def get_shipments(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=5, le=100),
    search: Optional[str] = Query(default=None),
    year_from: Optional[int] = Query(default=None, ge=2006, le=2015),
    year_to: Optional[int] = Query(default=None, ge=2006, le=2015),
    fulfill_via: Optional[str] = Query(default="All"),
    shipment_mode: Optional[str] = Query(default="All"),
    product_group: Optional[str] = Query(default="All"),
    country: Optional[str] = Query(default="All"),
    delivery_status: Optional[str] = Query(default="All"),
    sort_by: str = Query(default="delivered_to_client_date"),
    sort_dir: str = Query(default="desc"),
) -> dict[str, Any]:
    ship_df, line_df, _ = load_data()
    s, _ = _apply_filters(ship_df, line_df, year_from, year_to, fulfill_via, shipment_mode, product_group, country)

    if delivery_status and delivery_status != "All":
        s = s[s["delivery_status"] == delivery_status]

    if search:
        q = search.strip().lower()
        mask = (
            s["asn_dn_num"].astype(str).str.lower().str.contains(q, na=False)
            | s["country"].astype(str).str.lower().str.contains(q, na=False)
            | s["primary_vendor"].astype(str).str.lower().str.contains(q, na=False)
            | s["po_so_num"].astype(str).str.lower().str.contains(q, na=False)
        )
        s = s[mask]

    allowed_sort = {
        "delivered_to_client_date",
        "shipment_total_value_usd",
        "shipment_freight_usd",
        "shipment_weight_kg",
        "delivery_delay_days",
        "freight_pct_of_value",
        "country",
        "asn_dn_num",
    }
    if sort_by not in allowed_sort:
        sort_by = "delivered_to_client_date"
    ascending = sort_dir.lower() == "asc"
    s = s.sort_values(sort_by, ascending=ascending, na_position="last")

    total = int(len(s))
    start = (page - 1) * page_size
    chunk = s.iloc[start : start + page_size]

    cols = [
        "asn_dn_num", "po_so_num", "country", "fulfill_via", "shipment_mode",
        "vendor_inco_term", "primary_product_group", "primary_vendor",
        "scheduled_delivery_date", "delivered_to_client_date", "shipment_line_count",
        "shipment_total_value_usd", "shipment_weight_kg", "shipment_freight_usd",
        "freight_cost_status", "freight_pct_of_value", "delivery_delay_days", "delivery_status",
    ]
    rows = []
    for _, r in chunk[cols].iterrows():
        rec: dict[str, Any] = {}
        for c in cols:
            v = r[c]
            if pd.isna(v):
                rec[c] = None
            elif isinstance(v, (np.integer, int)):
                rec[c] = int(v)
            elif isinstance(v, (np.floating, float)):
                rec[c] = round(float(v), 2)
            else:
                rec[c] = str(v)
        rows.append(rec)

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total + page_size - 1) // page_size),
        "rows": rows,
    }


@app.get("/api/shipments/export")
def export_shipments(
    year_from: Optional[int] = Query(default=None, ge=2006, le=2015),
    year_to: Optional[int] = Query(default=None, ge=2006, le=2015),
    fulfill_via: Optional[str] = Query(default="All"),
    shipment_mode: Optional[str] = Query(default="All"),
    product_group: Optional[str] = Query(default="All"),
    country: Optional[str] = Query(default="All"),
    delivery_status: Optional[str] = Query(default="All"),
) -> StreamingResponse:
    ship_df, line_df, _ = load_data()
    s, _ = _apply_filters(ship_df, line_df, year_from, year_to, fulfill_via, shipment_mode, product_group, country)
    if delivery_status and delivery_status != "All":
        s = s[s["delivery_status"] == delivery_status]

    buf = io.StringIO()
    s.to_csv(buf, index=False)
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=filtered_shipments.csv"},
    )
