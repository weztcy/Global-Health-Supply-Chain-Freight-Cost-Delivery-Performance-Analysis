"""
Reproducible Data Profiling, Cleaning, Transformation, EDA, and Statistical Analysis
Project: Global Health Supply Chain Freight Cost & Delivery Performance Analysis
Source: dataset/Supply_Chain_Shipment_Pricing_Dataset.csv
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from scipy import stats


PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATASET_DIR = PROJECT_ROOT / "dataset"
SCRIPT_DIR = PROJECT_ROOT / "script"
OUTPUT_DIR = SCRIPT_DIR / "outputs"

RAW_CSV = DATASET_DIR / "Supply_Chain_Shipment_Pricing_Dataset.csv"
CLEANED_CSV = DATASET_DIR / "Supply_Chain_Shipment_Pricing_Dataset_cleaned.csv"
TRANSFORMED_LINE_CSV = DATASET_DIR / "Supply_Chain_Shipment_Pricing_Dataset_transformed.csv"
TRANSFORMED_SHIPMENT_CSV = DATASET_DIR / "Supply_Chain_Shipments_Aggregated_transformed.csv"
SUMMARY_JSON = OUTPUT_DIR / "analysis_summary.json"


def _to_snake(name: str) -> str:
    s = name.strip().lower()
    s = s.replace("#", "num").replace("/", "_").replace("(", "").replace(")", "")
    s = re.sub(r"[^a-z0-9]+", "_", s).strip("_")
    return s


def _parse_numeric_with_status(series: pd.Series, separate_label: str) -> tuple[pd.Series, pd.Series, pd.Series]:
    """Parse text numeric column containing status strings and 'See ASN/DN (ID#:...)' cross-references."""
    raw_str = series.astype(str).str.strip()
    numeric_val = pd.to_numeric(raw_str, errors="coerce")
    ref_id = raw_str.str.extract(r"ID#:(\d+)")[0]
    ref_id = pd.to_numeric(ref_id, errors="coerce").astype("Int64")

    status = pd.Series("Numeric", index=series.index, dtype="object")
    status[series.isna()] = "Missing"
    status[ref_id.notna()] = "Referenced First Line"
    status[raw_str == "Freight Included in Commodity Cost"] = "Included in Commodity Cost"
    status[raw_str == "Invoiced Separately"] = "Invoiced Separately"
    status[raw_str == separate_label] = separate_label
    other_mask = numeric_val.isna() & (status == "Numeric")
    if other_mask.any():
        status[other_mask] = raw_str[other_mask]

    return numeric_val, status, ref_id


def _iqr_stats(series: pd.Series) -> dict[str, Any]:
    s = series.dropna()
    if s.empty:
        return {"count": 0}
    q1 = float(s.quantile(0.25))
    med = float(s.median())
    q3 = float(s.quantile(0.75))
    iqr = q3 - q1
    lower = q1 - 1.5 * iqr
    upper = q3 + 1.5 * iqr
    outliers_high = int((s > upper).sum())
    outliers_low = int((s < lower).sum())
    return {
        "count": int(len(s)),
        "mean": round(float(s.mean()), 4),
        "std": round(float(s.std(ddof=1)), 4),
        "min": round(float(s.min()), 4),
        "p10": round(float(s.quantile(0.10)), 4),
        "q1": round(q1, 4),
        "median": round(med, 4),
        "q3": round(q3, 4),
        "p90": round(float(s.quantile(0.90)), 4),
        "p95": round(float(s.quantile(0.95)), 4),
        "max": round(float(s.max()), 4),
        "iqr": round(iqr, 4),
        "iqr_lower_bound": round(lower, 4),
        "iqr_upper_bound": round(upper, 4),
        "outliers_low_count": outliers_low,
        "outliers_high_count": outliers_high,
        "outliers_total_pct": round((outliers_low + outliers_high) / len(s) * 100, 2),
        "skewness": round(float(s.skew()), 4),
    }


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    if not RAW_CSV.exists():
        raise FileNotFoundError(f"Raw dataset not found at {RAW_CSV}")

    raw_df = pd.read_csv(RAW_CSV, low_memory=False)
    raw_row_count, raw_col_count = raw_df.shape

    # ------------------------------------------------------------------
    # 1. PROFILING RAW DATA
    # ------------------------------------------------------------------
    missing_raw = {}
    for col in raw_df.columns:
        cnt = int(raw_df[col].isna().sum())
        missing_raw[col] = {"count": cnt, "pct": round(cnt / raw_row_count * 100, 2)}

    non_id_cols = [c for c in raw_df.columns if c != "id"]
    dup_exact = int(raw_df.duplicated().sum())
    dup_excl_id_mask = raw_df.duplicated(subset=non_id_cols, keep=False)
    dup_excl_id_pairs = int(raw_df.duplicated(subset=non_id_cols, keep="first").sum())

    # ------------------------------------------------------------------
    # 2. DATA CLEANING
    # ------------------------------------------------------------------
    clean = raw_df.copy()
    clean.columns = [_to_snake(c) for c in clean.columns]

    # Parse dates
    pq_date = pd.to_datetime(clean["pq_first_sent_to_client_date"], format="%m/%d/%Y", errors="coerce")
    po_date = pd.to_datetime(clean["po_sent_to_vendor_date"], format="%m/%d/%Y", errors="coerce")
    sched_date = pd.to_datetime(clean["scheduled_delivery_date"], format="%d-%b-%y", errors="coerce")
    deliv_date = pd.to_datetime(clean["delivered_to_client_date"], format="%d-%b-%y", errors="coerce")
    rec_date = pd.to_datetime(clean["delivery_recorded_date"], format="%d-%b-%y", errors="coerce")

    clean["pq_date_status"] = np.where(
        pq_date.notna(),
        "Valid Date",
        clean["pq_first_sent_to_client_date"].astype(str).str.strip(),
    )
    clean["po_date_status"] = np.where(
        po_date.notna(),
        "Valid Date",
        clean["po_sent_to_vendor_date"].astype(str).str.strip(),
    )

    clean["pq_first_sent_to_client_date"] = pq_date.dt.strftime("%Y-%m-%d")
    clean["po_sent_to_vendor_date"] = po_date.dt.strftime("%Y-%m-%d")
    clean["scheduled_delivery_date"] = sched_date.dt.strftime("%Y-%m-%d")
    clean["delivered_to_client_date"] = deliv_date.dt.strftime("%Y-%m-%d")
    clean["delivery_recorded_date"] = rec_date.dt.strftime("%Y-%m-%d")

    # Standardize string columns
    str_cols = [
        "project_code", "pq_num", "po_so_num", "asn_dn_num", "country",
        "managed_by", "fulfill_via", "vendor_inco_term", "shipment_mode",
        "product_group", "sub_classification", "vendor", "item_description",
        "molecule_test_type", "brand", "dosage", "dosage_form", "manufacturing_site",
    ]
    for c in str_cols:
        clean[c] = clean[c].where(clean[c].isna(), clean[c].astype(str).str.strip())

    clean["shipment_mode_missing_flag"] = clean["shipment_mode"].isna()
    clean["shipment_mode"] = clean["shipment_mode"].fillna("Unknown")

    clean["dosage_missing_flag"] = clean["dosage"].isna()
    clean["dosage"] = clean["dosage"].fillna("Not Specified")

    clean["insurance_missing_flag"] = clean["line_item_insurance_usd"].isna()

    # Parse weight & freight cost cleanly
    weight_num, weight_status, weight_ref_id = _parse_numeric_with_status(
        raw_df["weight (kilograms)"], "Weight Captured Separately"
    )
    freight_num, freight_status, freight_ref_id = _parse_numeric_with_status(
        raw_df["freight cost (usd)"], "Freight Included in Commodity Cost"
    )

    clean["weight_kg"] = weight_num
    clean["weight_status"] = weight_status
    clean["weight_ref_id"] = weight_ref_id

    clean["freight_cost_usd"] = freight_num
    clean["freight_cost_status"] = freight_status
    clean["freight_ref_id"] = freight_ref_id

    # Quality & anomaly flags (preserve all rows; no silent deletion)
    clean["is_duplicate_excl_id"] = dup_excl_id_mask.values
    clean["is_zero_value_item"] = clean["line_item_value"] == 0
    clean["is_zero_weight_recorded"] = clean["weight_kg"] == 0

    clean.to_csv(CLEANED_CSV, index=False)

    # ------------------------------------------------------------------
    # 3. DATA TRANSFORMATION (LINE-ITEM & SHIPMENT GRAINS)
    # ------------------------------------------------------------------
    trans = clean.copy()

    trans["delivery_delay_days"] = (deliv_date - sched_date).dt.days
    trans["is_on_time"] = trans["delivery_delay_days"] <= 0
    trans["delivery_status"] = np.select(
        [trans["delivery_delay_days"] < 0, trans["delivery_delay_days"] == 0, trans["delivery_delay_days"] > 0],
        ["Early", "On-Time", "Late"],
        default="Unknown",
    )
    trans["delay_bucket"] = pd.cut(
        trans["delivery_delay_days"],
        bins=[-10000, -15, -1, 0, 7, 30, 10000],
        labels=["Early (>14d)", "Early (1-14d)", "Exact On-Time (0d)", "Late (1-7d)", "Late (8-30d)", "Late (>30d)"],
    ).astype(str)

    trans["po_to_delivery_days"] = (deliv_date - po_date).dt.days
    trans["pq_to_po_days"] = (po_date - pq_date).dt.days
    trans["delivery_record_lag_days"] = (rec_date - deliv_date).dt.days

    trans["delivered_year"] = deliv_date.dt.year
    trans["delivered_quarter"] = deliv_date.dt.to_period("Q").astype(str)
    trans["delivered_month"] = deliv_date.dt.to_period("M").astype(str)
    trans["is_partial_year_2015"] = trans["delivered_year"] == 2015

    # Shipment-level lookup from first line designation == True
    first_lines = trans[trans["first_line_designation"] == True].set_index("asn_dn_num")
    asn_totals = trans.groupby("asn_dn_num").agg(
        shipment_line_count=("id", "count"),
        shipment_total_value_usd=("line_item_value", "sum"),
        shipment_total_quantity=("line_item_quantity", "sum"),
        shipment_total_insurance_usd=("line_item_insurance_usd", "sum"),
        shipment_sched_nunique=("scheduled_delivery_date", "nunique"),
    )

    trans["shipment_line_count"] = trans["asn_dn_num"].map(asn_totals["shipment_line_count"])
    trans["shipment_total_value_usd"] = trans["asn_dn_num"].map(asn_totals["shipment_total_value_usd"])
    trans["shipment_total_quantity"] = trans["asn_dn_num"].map(asn_totals["shipment_total_quantity"])
    trans["shipment_freight_usd"] = trans["asn_dn_num"].map(first_lines["freight_cost_usd"])
    trans["shipment_freight_status"] = trans["asn_dn_num"].map(first_lines["freight_cost_status"])
    trans["shipment_weight_kg"] = trans["asn_dn_num"].map(first_lines["weight_kg"])
    trans["shipment_weight_status"] = trans["asn_dn_num"].map(first_lines["weight_status"])

    # Proportional freight allocation within ASN/DN for line-item breakdowns
    val_share = np.where(
        trans["shipment_total_value_usd"] > 0,
        trans["line_item_value"] / trans["shipment_total_value_usd"],
        1.0 / trans["shipment_line_count"],
    )
    trans["value_share_in_shipment"] = np.round(val_share, 6)
    trans["allocated_freight_usd"] = np.round(trans["shipment_freight_usd"] * val_share, 4)

    trans["freight_pct_of_value_line"] = np.where(
        (trans["allocated_freight_usd"].notna()) & (trans["line_item_value"] > 0),
        trans["allocated_freight_usd"] / trans["line_item_value"] * 100,
        np.nan,
    )
    trans["insurance_pct_of_value"] = np.where(
        (trans["line_item_insurance_usd"].notna()) & (trans["line_item_value"] > 0),
        trans["line_item_insurance_usd"] / trans["line_item_value"] * 100,
        np.nan,
    )
    trans["value_tier"] = pd.cut(
        trans["line_item_value"],
        bins=[-0.01, 10000, 50000, 200000, 1e12],
        labels=["Small (<$10K)", "Medium ($10K-$50K)", "Large ($50K-$200K)", "Mega (>$200K)"],
    ).astype(str)

    trans.to_csv(TRANSFORMED_LINE_CSV, index=False)

    # Build Shipment-Level Aggregated Dataset (7,030 unique ASN/DN shipments)
    # Use first-line attributes + shipment-level aggregates
    first_df = trans[trans["first_line_designation"] == True].copy()
    ship = first_df[[
        "asn_dn_num", "id", "project_code", "po_so_num", "country", "managed_by",
        "fulfill_via", "vendor_inco_term", "shipment_mode", "shipment_mode_missing_flag",
        "product_group", "sub_classification", "vendor", "manufacturing_site",
        "po_sent_to_vendor_date", "scheduled_delivery_date", "delivered_to_client_date",
        "delivery_recorded_date", "delivered_year", "delivered_quarter", "delivered_month",
        "is_partial_year_2015", "delivery_delay_days", "is_on_time", "delivery_status",
        "delay_bucket", "po_to_delivery_days", "weight_kg", "weight_status",
        "freight_cost_usd", "freight_cost_status",
    ]].rename(columns={
        "id": "first_line_id",
        "product_group": "primary_product_group",
        "sub_classification": "primary_sub_classification",
        "vendor": "primary_vendor",
        "manufacturing_site": "primary_manufacturing_site",
        "weight_kg": "shipment_weight_kg",
        "freight_cost_usd": "shipment_freight_usd",
    }).set_index("asn_dn_num")

    ship = ship.join(asn_totals)
    # Count distinct product groups/vendors in shipment
    multi_meta = trans.groupby("asn_dn_num").agg(
        distinct_product_groups=("product_group", "nunique"),
        distinct_vendors=("vendor", "nunique"),
        any_line_late=("delivery_delay_days", lambda s: bool((s > 0).any())),
        max_delay_days_in_asn=("delivery_delay_days", "max"),
    )
    ship = ship.join(multi_meta).reset_index()

    ship["freight_pct_of_value"] = np.where(
        (ship["shipment_freight_usd"].notna()) & (ship["shipment_total_value_usd"] > 0),
        ship["shipment_freight_usd"] / ship["shipment_total_value_usd"] * 100,
        np.nan,
    )
    ship["freight_per_kg_usd"] = np.where(
        (ship["shipment_freight_usd"].notna()) & (ship["shipment_weight_kg"].notna()) & (ship["shipment_weight_kg"] > 0),
        ship["shipment_freight_usd"] / ship["shipment_weight_kg"],
        np.nan,
    )
    ship["total_logistics_cost_usd"] = (
        ship["shipment_freight_usd"].fillna(0) + ship["shipment_total_insurance_usd"].fillna(0)
    )
    ship["has_numeric_freight"] = ship["shipment_freight_usd"].notna()
    ship["has_numeric_weight"] = ship["shipment_weight_kg"].notna()

    ship.to_csv(TRANSFORMED_SHIPMENT_CSV, index=False)

    # ------------------------------------------------------------------
    # 4. RECONCILIATION & ANALYSIS METRICS
    # ------------------------------------------------------------------
    # Verify freight sum reconciliation
    raw_freight_sum = float(pd.to_numeric(raw_df["freight cost (usd)"], errors="coerce").sum())
    ship_freight_sum = float(ship["shipment_freight_usd"].sum())
    alloc_freight_sum = float(trans["allocated_freight_usd"].sum())
    raw_val_sum = float(raw_df["line item value"].sum())
    ship_val_sum = float(ship["shipment_total_value_usd"].sum())
    raw_ins_sum = float(raw_df["line item insurance (usd)"].sum())
    ship_ins_sum = float(ship["shipment_total_insurance_usd"].sum())

    # Valid freight subset (at shipment grain)
    ship_f = ship[ship["shipment_freight_usd"].notna()].copy()
    ship_fw = ship[(ship["shipment_freight_usd"].notna()) & (ship["shipment_weight_kg"] > 0)].copy()

    # KPI Summary
    kpis = {
        "total_line_items": int(len(trans)),
        "total_unique_shipments": int(len(ship)),
        "total_countries": int(trans["country"].nunique()),
        "total_vendors": int(trans["vendor"].nunique()),
        "total_commodity_value_usd": round(raw_val_sum, 2),
        "total_freight_cost_usd": round(ship_freight_sum, 2),
        "total_insurance_usd": round(raw_ins_sum, 2),
        "shipments_with_numeric_freight": int(len(ship_f)),
        "shipments_freight_included_in_cost": int((ship["freight_cost_status"] == "Freight Included in Commodity Cost").sum()),
        "shipments_freight_invoiced_separately": int((ship["freight_cost_status"] == "Invoiced Separately").sum()),
        "shipments_with_numeric_weight": int(ship["has_numeric_weight"].sum()),
        "freight_pct_of_value_overall_numeric_subset": round(
            float(ship_f["shipment_freight_usd"].sum() / ship_f["shipment_total_value_usd"].sum() * 100), 2
        ),
        "median_shipment_freight_usd": round(float(ship_f["shipment_freight_usd"].median()), 2),
        "mean_shipment_freight_usd": round(float(ship_f["shipment_freight_usd"].mean()), 2),
        "median_freight_pct_of_value": round(float(ship_f["freight_pct_of_value"].median()), 2),
        "median_freight_per_kg_usd": round(float(ship_fw["freight_per_kg_usd"].median()), 2),
        "on_time_delivery_rate_line_pct": round(float(trans["is_on_time"].mean() * 100), 2),
        "on_time_delivery_rate_shipment_pct": round(float(ship["is_on_time"].mean() * 100), 2),
        "early_deliveries_line": int((trans["delivery_status"] == "Early").sum()),
        "exact_on_time_line": int((trans["delivery_status"] == "On-Time").sum()),
        "late_deliveries_line": int((trans["delivery_status"] == "Late").sum()),
        "late_deliveries_shipment": int((ship["delivery_status"] == "Late").sum()),
        "mean_delay_days_line": round(float(trans["delivery_delay_days"].mean()), 2),
        "median_delay_days_line": round(float(trans["delivery_delay_days"].median()), 2),
        "mean_delay_days_when_late_line": round(float(trans.loc[trans["delivery_delay_days"] > 0, "delivery_delay_days"].mean()), 2),
        "median_po_to_delivery_days": round(float(trans["po_to_delivery_days"].median()), 2),
        "date_range_delivered_min": str(deliv_date.min().date()),
        "date_range_delivered_max": str(deliv_date.max().date()),
    }

    # Helper for grouped breakdown
    def _group_metrics(group_col: str) -> list[dict[str, Any]]:
        # Combine line-item counts/values with shipment-level freight & on-time
        g_line = trans.groupby(group_col).agg(
            line_items=("id", "count"),
            commodity_value_usd=("line_item_value", "sum"),
            insurance_usd=("line_item_insurance_usd", "sum"),
            on_time_rate_line_pct=("is_on_time", lambda s: s.mean() * 100),
            mean_delay_days=("delivery_delay_days", "mean"),
            median_delay_days=("delivery_delay_days", "median"),
            late_line_count=("delivery_delay_days", lambda s: int((s > 0).sum())),
        )
        ship_col = group_col if group_col in ship.columns else f"primary_{group_col}"
        g_ship = ship.groupby(ship_col).agg(
            shipments=("asn_dn_num", "count"),
            on_time_rate_ship_pct=("is_on_time", lambda s: s.mean() * 100),
            shipments_with_freight=("shipment_freight_usd", lambda s: int(s.notna().sum())),
            total_freight_usd=("shipment_freight_usd", "sum"),
            median_freight_usd=("shipment_freight_usd", "median"),
            mean_freight_usd=("shipment_freight_usd", "mean"),
            median_freight_pct=("freight_pct_of_value", "median"),
            median_freight_per_kg=("freight_per_kg_usd", "median"),
            total_weight_kg=("shipment_weight_kg", "sum"),
        )
        # Value of shipments that have numeric freight (for accurate freight/value ratio)
        g_ship_f = ship_f.groupby(ship_col).agg(
            freight_covered_value_usd=("shipment_total_value_usd", "sum")
        )
        merged = g_line.join(g_ship, how="outer").join(g_ship_f, how="left").reset_index()
        merged = merged.rename(columns={merged.columns[0]: group_col})
        merged["freight_to_covered_value_pct"] = np.where(
            merged["freight_covered_value_usd"] > 0,
            merged["total_freight_usd"] / merged["freight_covered_value_usd"] * 100,
            np.nan,
        )
        merged = merged.sort_values("commodity_value_usd", ascending=False)
        records = []
        for _, r in merged.iterrows():
            rec = {}
            for k, v in r.items():
                if pd.isna(v):
                    rec[k] = None
                elif isinstance(v, (np.integer, int)):
                    rec[k] = int(v)
                elif isinstance(v, (np.floating, float)):
                    rec[k] = round(float(v), 2)
                else:
                    rec[k] = str(v)
            records.append(rec)
        return records

    by_shipment_mode = _group_metrics("shipment_mode")
    by_fulfill_via = _group_metrics("fulfill_via")
    by_product_group = _group_metrics("product_group")
    by_inco_term = _group_metrics("vendor_inco_term")
    by_country_all = _group_metrics("country")
    by_vendor_all = _group_metrics("vendor")
    by_year = _group_metrics("delivered_year")

    # Quarterly trend (shipment & line level)
    q_line = trans.groupby("delivered_quarter").agg(
        line_items=("id", "count"),
        commodity_value_usd=("line_item_value", "sum"),
        on_time_rate_line_pct=("is_on_time", lambda s: round(float(s.mean() * 100), 2)),
        mean_delay_days=("delivery_delay_days", lambda s: round(float(s.mean()), 2)),
    )
    q_ship = ship.groupby("delivered_quarter").agg(
        shipments=("asn_dn_num", "count"),
        total_freight_usd=("shipment_freight_usd", "sum"),
        median_freight_usd=("shipment_freight_usd", lambda s: round(float(s.median()), 2) if s.notna().any() else None),
        on_time_rate_ship_pct=("is_on_time", lambda s: round(float(s.mean() * 100), 2)),
    )
    q_df = q_line.join(q_ship).reset_index().sort_values("delivered_quarter")
    by_quarter = json.loads(q_df.to_json(orient="records"))

    # Delay bucket breakdown
    delay_buckets = (
        trans.groupby("delay_bucket")
        .agg(line_items=("id", "count"), commodity_value_usd=("line_item_value", "sum"))
        .reset_index()
        .to_dict(orient="records")
    )

    # Freight status breakdown (shipment level)
    freight_status_summary = (
        ship.groupby("freight_cost_status")
        .agg(
            shipments=("asn_dn_num", "count"),
            commodity_value_usd=("shipment_total_value_usd", "sum"),
            on_time_rate_pct=("is_on_time", lambda s: round(float(s.mean() * 100), 2)),
        )
        .reset_index()
        .to_dict(orient="records")
    )

    # Cross-tab: fulfill_via x shipment_mode (at shipment grain)
    mode_fulfill = (
        ship.groupby(["fulfill_via", "shipment_mode"])
        .agg(
            shipments=("asn_dn_num", "count"),
            shipments_with_freight=("shipment_freight_usd", lambda s: int(s.notna().sum())),
            total_freight_usd=("shipment_freight_usd", lambda s: round(float(s.sum()), 2)),
            median_freight_usd=("shipment_freight_usd", lambda s: round(float(s.median()), 2) if s.notna().any() else None),
            commodity_value_usd=("shipment_total_value_usd", lambda s: round(float(s.sum()), 2)),
            on_time_rate_pct=("is_on_time", lambda s: round(float(s.mean() * 100), 2)),
            mean_delay_days=("delivery_delay_days", lambda s: round(float(s.mean()), 2)),
        )
        .reset_index()
    )
    mode_x_fulfill = json.loads(mode_fulfill.to_json(orient="records"))

    # ------------------------------------------------------------------
    # 5. CORRELATIONS & STATISTICAL TESTS
    # ------------------------------------------------------------------
    # Correlations on valid shipment weight & freight & value & delay
    corr_cols = ["shipment_freight_usd", "shipment_weight_kg", "shipment_total_value_usd", "shipment_line_count", "delivery_delay_days"]
    corr_df = ship[corr_cols].dropna()
    pearson_mat = corr_df.corr(method="pearson").round(4).to_dict()
    spearman_mat = corr_df.corr(method="spearman").round(4).to_dict()

    # Statistical tests
    stat_tests = {}
    # 1. Freight cost across Shipment Modes (known modes, numeric freight)
    known_modes = ["Air", "Truck", "Air Charter", "Ocean"]
    mode_groups = [
        ship_f.loc[ship_f["shipment_mode"] == m, "shipment_freight_usd"].dropna().values
        for m in known_modes
    ]
    kw_stat, kw_p = stats.kruskal(*mode_groups)
    stat_tests["kruskal_freight_by_shipment_mode"] = {
        "groups": known_modes,
        "group_ns": [int(len(g)) for g in mode_groups],
        "statistic": round(float(kw_stat), 4),
        "p_value": float(f"{kw_p:.6e}"),
        "significant_alpha_0_05": bool(kw_p < 0.05),
    }

    # 2. Freight cost: From RDC vs Direct Drop (Mann-Whitney U)
    rdc_f = ship_f.loc[ship_f["fulfill_via"] == "From RDC", "shipment_freight_usd"].dropna()
    dd_f = ship_f.loc[ship_f["fulfill_via"] == "Direct Drop", "shipment_freight_usd"].dropna()
    mw_stat, mw_p = stats.mannwhitneyu(rdc_f, dd_f, alternative="two-sided")
    stat_tests["mannwhitney_freight_by_fulfill_via"] = {
        "n_from_rdc": int(len(rdc_f)),
        "n_direct_drop": int(len(dd_f)),
        "median_from_rdc": round(float(rdc_f.median()), 2),
        "median_direct_drop": round(float(dd_f.median()), 2),
        "statistic": round(float(mw_stat), 2),
        "p_value": float(f"{mw_p:.6e}"),
        "significant_alpha_0_05": bool(mw_p < 0.05),
    }

    # 3. On-Time Delivery vs Fulfill Via (Chi-Square on shipment level)
    ct_fulfill = pd.crosstab(ship["fulfill_via"], ship["is_on_time"])
    chi2_f, p_f, dof_f, _ = stats.chi2_contingency(ct_fulfill)
    stat_tests["chi2_ontime_by_fulfill_via_shipment"] = {
        "contingency_table": ct_fulfill.to_dict(),
        "chi2": round(float(chi2_f), 4),
        "dof": int(dof_f),
        "p_value": float(f"{p_f:.6e}"),
        "significant_alpha_0_05": bool(p_f < 0.05),
    }

    # 4. On-Time Delivery vs Shipment Mode (known modes, shipment level)
    ship_known_mode = ship[ship["shipment_mode"].isin(known_modes)]
    ct_mode = pd.crosstab(ship_known_mode["shipment_mode"], ship_known_mode["is_on_time"])
    chi2_m, p_m, dof_m, _ = stats.chi2_contingency(ct_mode)
    stat_tests["chi2_ontime_by_shipment_mode_shipment"] = {
        "contingency_table": ct_mode.to_dict(),
        "chi2": round(float(chi2_m), 4),
        "dof": int(dof_m),
        "p_value": float(f"{p_m:.6e}"),
        "significant_alpha_0_05": bool(p_m < 0.05),
    }

    # 5. Spearman correlation freight vs weight (log/numeric > 0)
    sp_fw, sp_fw_p = stats.spearmanr(ship_fw["shipment_weight_kg"], ship_fw["shipment_freight_usd"])
    sp_fv, sp_fv_p = stats.spearmanr(ship_f["shipment_total_value_usd"], ship_f["shipment_freight_usd"])
    stat_tests["spearman_correlations"] = {
        "weight_vs_freight": {"n": int(len(ship_fw)), "rho": round(float(sp_fw), 4), "p_value": float(f"{sp_fw_p:.6e}")},
        "value_vs_freight": {"n": int(len(ship_f)), "rho": round(float(sp_fv), 4), "p_value": float(f"{sp_fv_p:.6e}")},
    }

    # Top expensive freight shipments & worst late shipments for case diagnostics
    top_freight_shipments = json.loads(
        ship_f.sort_values("shipment_freight_usd", ascending=False)
        .head(10)[["asn_dn_num", "country", "fulfill_via", "shipment_mode", "primary_product_group", "shipment_total_value_usd", "shipment_weight_kg", "shipment_freight_usd", "freight_pct_of_value", "delivery_delay_days", "delivered_to_client_date"]]
        .to_json(orient="records")
    )
    top_late_shipments = json.loads(
        ship.sort_values("delivery_delay_days", ascending=False)
        .head(10)[["asn_dn_num", "country", "fulfill_via", "shipment_mode", "primary_product_group", "primary_vendor", "shipment_total_value_usd", "shipment_freight_usd", "scheduled_delivery_date", "delivered_to_client_date", "delivery_delay_days"]]
        .to_json(orient="records")
    )

    summary = {
        "metadata": {
            "project_title": "Global Health Supply Chain Freight Cost & Delivery Performance Analysis",
            "method": "Python",
            "raw_file": str(RAW_CSV.relative_to(PROJECT_ROOT)),
            "cleaned_file": str(CLEANED_CSV.relative_to(PROJECT_ROOT)),
            "transformed_line_file": str(TRANSFORMED_LINE_CSV.relative_to(PROJECT_ROOT)),
            "transformed_shipment_file": str(TRANSFORMED_SHIPMENT_CSV.relative_to(PROJECT_ROOT)),
        },
        "profiling": {
            "raw_rows": raw_row_count,
            "raw_cols": raw_col_count,
            "unique_ids": int(raw_df["id"].nunique()),
            "unique_asn_dn": int(raw_df["asn/dn #"].nunique()),
            "exact_duplicate_rows": dup_exact,
            "duplicate_rows_excl_id_extra_count": dup_excl_id_pairs,
            "duplicate_rows_excl_id_total_involved": int(dup_excl_id_mask.sum()),
            "missing_raw": missing_raw,
            "pq_date_status_counts": clean["pq_date_status"].value_counts().to_dict(),
            "po_date_status_counts": clean["po_date_status"].value_counts().to_dict(),
            "weight_status_counts": clean["weight_status"].value_counts().to_dict(),
            "freight_cost_status_counts": clean["freight_cost_status"].value_counts().to_dict(),
            "numeric_distributions_line": {
                "line_item_quantity": _iqr_stats(trans["line_item_quantity"]),
                "line_item_value": _iqr_stats(trans["line_item_value"]),
                "pack_price": _iqr_stats(trans["pack_price"]),
                "unit_price": _iqr_stats(trans["unit_price"]),
                "line_item_insurance_usd": _iqr_stats(trans["line_item_insurance_usd"]),
                "delivery_delay_days": _iqr_stats(trans["delivery_delay_days"]),
            },
            "numeric_distributions_shipment": {
                "shipment_freight_usd": _iqr_stats(ship["shipment_freight_usd"]),
                "shipment_weight_kg": _iqr_stats(ship["shipment_weight_kg"]),
                "freight_pct_of_value": _iqr_stats(ship["freight_pct_of_value"]),
                "freight_per_kg_usd": _iqr_stats(ship_fw["freight_per_kg_usd"]),
            },
        },
        "reconciliation": {
            "raw_commodity_value_sum": round(raw_val_sum, 2),
            "ship_commodity_value_sum": round(ship_val_sum, 2),
            "raw_numeric_freight_sum": round(raw_freight_sum, 2),
            "ship_numeric_freight_sum": round(ship_freight_sum, 2),
            "allocated_line_freight_sum": round(alloc_freight_sum, 2),
            "raw_insurance_sum": round(raw_ins_sum, 2),
            "ship_insurance_sum": round(ship_ins_sum, 2),
        },
        "kpis": kpis,
        "breakdowns": {
            "by_year": by_year,
            "by_quarter": by_quarter,
            "by_shipment_mode": by_shipment_mode,
            "by_fulfill_via": by_fulfill_via,
            "by_product_group": by_product_group,
            "by_inco_term": by_inco_term,
            "by_country_top15": by_country_all[:15],
            "by_country_all": by_country_all,
            "by_vendor_top15": by_vendor_all[:15],
            "delay_buckets": delay_buckets,
            "freight_status_summary": freight_status_summary,
            "mode_x_fulfill": mode_x_fulfill,
        },
        "correlations": {
            "n_complete_shipments": int(len(corr_df)),
            "pearson": pearson_mat,
            "spearman": spearman_mat,
        },
        "statistical_tests": stat_tests,
        "diagnostics": {
            "top_freight_shipments": top_freight_shipments,
            "top_late_shipments": top_late_shipments,
        },
    }

    with open(SUMMARY_JSON, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)

    print("Analysis pipeline completed successfully.")
    print(f"Cleaned rows: {len(clean)} | Transformed line rows: {len(trans)} | Transformed shipment rows: {len(ship)}")
    print(f"Reconciliation -> Raw Freight: ${raw_freight_sum:,.2f} | Ship Freight: ${ship_freight_sum:,.2f} | Alloc Line Freight: ${alloc_freight_sum:,.2f}")
    print(f"Reconciliation -> Raw Value: ${raw_val_sum:,.2f} | Ship Value: ${ship_val_sum:,.2f}")
    print(f"KPIs -> On-time (line): {kpis['on_time_delivery_rate_line_pct']}% | On-time (ship): {kpis['on_time_delivery_rate_shipment_pct']}%")
    print(f"Summary saved to: {SUMMARY_JSON}")


if __name__ == "__main__":
    main()
