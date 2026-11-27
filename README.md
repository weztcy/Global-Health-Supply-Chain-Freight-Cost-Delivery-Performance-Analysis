# Global Health Supply Chain Freight Cost & Delivery Performance Analysis

![Project Banner](screenshots/banner.webp)

![Project Type](https://img.shields.io/badge/Project_Type-Code--Based_Analytics-blue)
![Primary Language](https://img.shields.io/badge/Primary_Language-Python-blue)
![Analytics Tools](https://img.shields.io/badge/Analytics_Tools-SciPy_%7C_FastAPI-orange)
![Data Processing](https://img.shields.io/badge/Data_Processing-Pandas_%7C_NumPy-informational)
![Visualization Tools](https://img.shields.io/badge/Visualization_Tools-Recharts_%7C_Tailwind_CSS-purple)
![Dashboard Platform](https://img.shields.io/badge/Dashboard_Platform-Next.js_%2B_FastAPI-red)
![Dataset Format](https://img.shields.io/badge/Dataset_Format-CSV_%2F_JSON-green)
![Project Status](https://img.shields.io/badge/Project_Status-Completed-success)
![Project Year](https://img.shields.io/badge/Project_Year-2026-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Project Overview

This project investigates freight cost efficiency, commodity value concentration, and on-time delivery performance across a global health supply chain procurement and logistics network covering 43 recipient countries and 73 vendors from May 2006 through September 2015. By separating line-item records (`10,324` rows) from unique shipment notices (`7,030` `ASN/DN` shipments), the analysis prevents freight double counting and evaluates cost-versus-reliability trade-offs across fulfillment channels, transport modes, product groups, and Incoterms. The deliverables include a reproducible Python cleaning and statistical pipeline, a FastAPI and Next.js interactive analytics dashboard, and a 15-slide executive presentation.

## Business Understanding

Global health procurement programs must continuously balance two competing operational priorities: minimizing logistics expenditure (freight and insurance) so scarce donor funds procure more life-saving commodities, and maintaining strict delivery reliability (`On-Time Delivery Rate`) to prevent clinic stockouts of antiretroviral (`ARV`), HIV rapid diagnostic test (`HRDT`), and antimalarial (`ACT`, `ANTM`, `MRDT`) supplies. Operational complexity spans two fulfillment pathways (`From RDC` managed by SCMS regional distribution centers vs. `Direct Drop` from manufacturers), four transport modes (`Air`, `Truck`, `Air Charter`, `Ocean`), and varied Incoterms (`EXW`, `DDP`, `FCA`, `CIP`).

Key analytical questions addressed in this study:
- What is the overall financial scale, freight cost ratio (`freight % of value` and `freight per kg`), and `On-Time Delivery Rate` across line items and unique shipments from 2006 to 2015?
- How did procurement volume, freight spend, and delivery timeliness evolve annually and across all 38 quarters (`2006Q2`–`2015Q3`)?
- What measurable cost-versus-reliability trade-offs exist between `From RDC` and `Direct Drop`, and across `Air`, `Truck`, `Air Charter`, and `Ocean` modes?
- Which product groups, Incoterms, destination countries, and vendors drive disproportionate freight burdens or chronic delivery delays?
- How strongly do shipment weight, commodity value, and line-item complexity correlate with freight expenditure and delivery delay days?

## Dataset & Data Sources

The raw source dataset originates from a single flat CSV file capturing end-to-end Price Quotation (`PQ`), Purchase Order / Sales Order (`PO/SO`), and Advance Shipment Notice / Delivery Note (`ASN/DN`) records. To preserve full auditability without mutating source values, the pipeline produces three derived analytical tables alongside the raw file, reconciling `$1,627,584,457.29` in commodity value and `$68,817,849.41` in numeric freight spend across all stages.

| Dataset | Source / Stage | Period | Rows | Columns | Format |
|---|---|---|---|---:|---|
| [Supply_Chain_Shipment_Pricing_Dataset.csv](dataset/Supply_Chain_Shipment_Pricing_Dataset.csv) | Raw procurement & shipment log | May 2006 – Sep 2015 | 10,324 | 33 | CSV |
| [Supply_Chain_Shipment_Pricing_Dataset_cleaned.csv](dataset/Supply_Chain_Shipment_Pricing_Dataset_cleaned.csv) | Standardized & status-parsed line items | May 2006 – Sep 2015 | 10,324 | 46 | CSV |
| [Supply_Chain_Shipment_Pricing_Dataset_transformed.csv](dataset/Supply_Chain_Shipment_Pricing_Dataset_transformed.csv) | Enriched line-item grain with allocated freight | May 2006 – Sep 2015 | 10,324 | 69 | CSV |
| [Supply_Chain_Shipments_Aggregated_transformed.csv](dataset/Supply_Chain_Shipments_Aggregated_transformed.csv) | Deduplicated `ASN/DN` shipment grain | May 2006 – Sep 2015 | 7,030 | 45 | CSV |

## Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| Programming Language | Python | Core ETL pipeline, data profiling, cleaning, transformation, and statistical testing |
| Data Processing | Pandas, NumPy | Vectorized parsing, dual-grain aggregation, ratio engineering, and 100% reconciliation |
| Statistical Analysis | SciPy | Non-parametric hypothesis tests (Kruskal-Wallis H, Mann-Whitney U, Chi-Square, Spearman) |
| Backend API | FastAPI, Uvicorn | RESTful analytical endpoints for dynamic filtering, pagination, and CSV export |
| Frontend Dashboard | Next.js, React, TypeScript, Tailwind CSS | Responsive 6-tab dark-mode Single Page Application (SPA) with global filter controls |
| Data Visualization | Recharts, Lucide Icons, Canva | Composed trend charts, correlation heatmaps, scatter plots, and 15-slide presentation |
| Automation & QA | Node.js (CDP), Pytest / TestClient | Automated headless dashboard verification (`dashboard_full-page.png`) and API validation |

## Analytical Workflow

The analysis follows the 10-stage Data Analytics workflow, with complete technical documentation stored in the [reports/](reports/) directory.

| No. | Workflow | Status | Documentation |
|---:|---|---|---|
| 1 | Business Understanding | Mandatory (Completed) | [01. Business Understanding.md](reports/01.%20Business%20Understanding.md) |
| 2 | Data Understanding & Inspection | Mandatory (Completed) | [02. Data Understanding.md](reports/02.%20Data%20Understanding.md) |
| 3 | Data Profiling & Quality Assessment | Mandatory (Completed) | [03. Data Profiling & Quality Assessment.md](reports/03.%20Data%20Profiling%20%26%20Quality%20Assessment.md) |
| 4 | Data Cleaning | Conditional (Performed) | [04. Data Cleaning.md](reports/04.%20Data%20Cleaning.md) |
| 5 | Data Transformation & Preparation | Conditional (Performed) | [05. Data Transformation.md](reports/05.%20Data%20Transformation.md) |
| 6 | Exploratory Data Analysis (EDA) | Mandatory (Completed) | [06. Exploratory Data Analysis (EDA).md](reports/06.%20Exploratory%20Data%20Analysis%20%28EDA%29.md) |
| 7 | Statistical Analysis | Conditional (Performed) | [07. Data Analysis.md](reports/07.%20Data%20Analysis.md) |
| 8 | Data Visualization | Mandatory (Completed) | [08. Data Visualization.md](reports/08.%20Data%20Visualization.md) |
| 9 | Insight Generation & Interpretation | Mandatory (Completed) | [09. Business Insights & Recommendations.md](reports/09.%20Business%20Insights%20%26%20Recommendations.md) |
| 10 | Reporting & Business Recommendation | Mandatory (Completed) | [10. Data Analysis Presentation.md](reports/10.%20Data%20Analysis%20Presentation.md) |

## Data Cleaning

Non-destructive data cleaning was executed in [script/analysis.py](script/analysis.py) to retain all `10,324` source records while resolving mixed text-numeric fields, heterogeneous date formats, and structured missingness without distorting financial totals.

| Issue Identified | Scope / Volume | Cleaning Action | Validation Outcome |
|---|---|---|---|
| Mixed text/cross-reference strings in `freight cost (usd)` and `weight (kilograms)` | 2,445 cross-references (`See ASN/DN (ID#:...)`), 1,442 `Included in Commodity Cost`, 239 `Invoiced Separately`, 1,507 `Weight Captured Separately` | Parsed numeric values into `float64`, extracted `ID#:` integers into `freight_ref_id` / `weight_ref_id`, and preserved status labels | 100% match across all 2,445 reference IDs; zero double counting |
| Missing `shipment mode` values | 360 rows (`3.49%`), exclusively in 2006–2008 | Imputed explicit `"Unknown"` label and added `shipment_mode_missing_flag` | Preserved `$40.37M` in early historical shipments |
| Missing `dosage` and `line item insurance (usd)` | 1,736 `dosage` rows (mostly diagnostic kits); 287 `insurance` rows | Filled `dosage` as `"Not Specified"` with flag; preserved `insurance` `NaN` with flag | Prevented artificial mean/zero distortion |
| Heterogeneous date formats & process labels | `M/D/YYYY` (`pq`/`po`) and `D-Mon-YY` (`scheduled`/`delivered`/`recorded`) | Separated `Pre-PQ Process`, `N/A - From RDC`, and `Date Not Captured` into status columns; standardized valid dates to `YYYY-MM-DD` | 100% parse success on all 10,324 core delivery dates |
| Non-ID duplicate pairs & zero-value/weight edge cases | 4 pairs (8 rows) identical excluding `id`; 17 `$0` items (`[DON]`); 1 `0 kg` row | Flagged via `is_duplicate_excl_id`, `is_zero_value_item`, and `is_zero_weight_recorded` | Exact reconciliation of `$1,627,584,457.29` value and `$68,817,849.41` freight |

Cleaning sequence:
1. Standardize all 33 column headers to `snake_case` and strip leading/trailing whitespace across all 18 text columns.
2. Parse `pq` and `po` dates separately from status strings, and convert delivery dates (`scheduled`, `delivered`, `delivery_recorded`) to ISO `YYYY-MM-DD`.
3. Decompose `weight (kilograms)` and `freight cost (usd)` into numeric columns, categorical status columns, and integer cross-reference IDs.
4. Populate explicit missingness and edge-case audit flags (`shipment_mode_missing_flag`, `dosage_missing_flag`, `insurance_missing_flag`, `is_duplicate_excl_id`, `is_zero_value_item`, `is_zero_weight_recorded`).
5. Export [Supply_Chain_Shipment_Pricing_Dataset_cleaned.csv](dataset/Supply_Chain_Shipment_Pricing_Dataset_cleaned.csv) (`10,324` rows × `46` columns) and assert zero sum drift.

## Data Transformation & Preparation

Because freight cost and weight are recorded once per `ASN/DN` on the row where `first_line_designation == True`, the transformation stage constructs both an enriched line-item dataset (`10,324` × `69`) and a deduplicated shipment-level table (`7,030` × `45`).

| Derived Feature / Table | Granularity | Formula / Transformation Logic | Analytical Purpose |
|---|---|---|---|
| `delivery_delay_days` & `is_on_time` | Line & Shipment | `delivered_to_client_date - scheduled_delivery_date`; on-time if `<= 0` | Measures schedule adherence and late risk |
| `delay_bucket` | Line & Shipment | 6 bands: `Early (>14d)`, `Early (1-14d)`, `Exact On-Time (0d)`, `Late (1-7d)`, `Late (8-30d)`, `Late (>30d)` | Profiles tail severity beyond binary OTD |
| `po_to_delivery_days` & `pq_to_po_days` | Line & Shipment | Elapsed days between `PQ`, `PO`, and `delivered_to_client_date` | Evaluates procurement and transit lead times |
| `value_share_in_shipment` & `allocated_freight_usd` | Line Item | `line_item_value / shipment_total_value_usd` multiplied by `shipment_freight_usd` | Enables value-weighted line-item freight slicing |
| `freight_pct_of_value` & `freight_per_kg_usd` | Shipment (`ASN/DN`) | `shipment_freight_usd / shipment_total_value_usd * 100` and `/ shipment_weight_kg` (for `> 0`) | Benchmarks logistics cost intensity safely |
| `is_partial_year_2015` | Line & Shipment | Boolean flag for `delivered_year == 2015` (data ends `2015-09-14`) | Prevents misinterpreting partial-year volume drops |

Transformation sequence:
1. Compute schedule variance (`delivery_delay_days`), binary on-time indicator (`is_on_time`), 6-tier `delay_bucket`, and `value_tier` brackets (`Small` to `Mega`).
2. Extract calendar dimensions (`delivered_year`, `delivered_quarter`, `delivered_month`) and tag partial 2015 coverage (`is_partial_year_2015`).
3. Aggregate commodity value, quantity, insurance, and line counts by `asn_dn_num` (`7,030` groups) and attach shipment totals back to line items for proportional `allocated_freight_usd`.
4. Build [Supply_Chain_Shipments_Aggregated_transformed.csv](dataset/Supply_Chain_Shipments_Aggregated_transformed.csv) using `first_line_designation == True` attributes and compute safe zero-guarded efficiency ratios (`freight_pct_of_value`, `freight_per_kg_usd`).
5. Reconcile raw, shipment-level, and allocated line-item sums to `$0.00` variance in [analysis_summary.json](script/outputs/analysis_summary.json).

## Statistical Analysis

Because all monetary and physical variables exhibit severe right-skewness (`skewness` from `4.69` for shipment freight to `42.51` for shipment weight and `78.51` for per-shipment freight-to-value ratios), non-parametric rank-based and contingency tests were executed in `scipy.stats` at $\alpha = 0.05$.

| Statistical Test | Variables Evaluated | Sample ($n$) | Test Statistic | p-value | Conclusion ($\alpha = 0.05$) |
|---|---|---:|---:|---:|---|
| Kruskal-Wallis H | `shipment_freight_usd` across 4 known `shipment_mode` groups | 5,987 | $H = 421.68$ | $4.45 \times 10^{-91}$ | Significant freight cost difference across modes |
| Mann-Whitney U | `shipment_freight_usd` between `From RDC` vs. `Direct Drop` | 6,198 | $U = 4,879,222.5$ | $0.2387$ | Not significant in absolute shipment USD (`$6,031` vs `$5,678`), despite half the per-kg intensity in RDC |
| Chi-Square ($\chi^2$) | `is_on_time` vs. `fulfill_via` (`From RDC` vs. `Direct Drop`) | 7,030 | $\chi^2 = 147.64$ ($df=1$) | $5.70 \times 10^{-34}$ | Significant OTD gap (`83.84%` vs. `93.09%`) |
| Chi-Square ($\chi^2$) | `is_on_time` across 4 known `shipment_mode` groups | 6,804 | $\chi^2 = 173.78$ ($df=3$) | $1.94 \times 10^{-37}$ | Significant OTD gap (`Air` `91.46%` vs. `Truck` `79.33%`) |
| Spearman Rank ($\rho$) | `shipment_weight_kg` vs. `shipment_freight_usd` | 6,174 | $\rho = 0.7423$ | $< 10^{-300}$ | Strong positive monotonic correlation |
| Spearman Rank ($\rho$) | `shipment_total_value_usd` vs. `shipment_freight_usd` | 6,198 | $\rho = 0.7091$ | $< 10^{-300}$ | Strong positive monotonic correlation |

Representative verification code from [script/analysis.py](script/analysis.py):

```python
known_modes = ["Air", "Truck", "Air Charter", "Ocean"]
mode_groups = [
    ship_f.loc[ship_f["shipment_mode"] == m, "shipment_freight_usd"].dropna().values
    for m in known_modes
]
kw_stat, kw_p = stats.kruskal(*mode_groups)

ct_fulfill = pd.crosstab(ship["fulfill_via"], ship["is_on_time"])
chi2_f, p_f, dof_f, _ = stats.chi2_contingency(ct_fulfill)

sp_fw, sp_fw_p = stats.spearmanr(ship_fw["shipment_weight_kg"], ship_fw["shipment_freight_usd"])
```

## Data Dictionary

Key fields across the cleaned and transformed analytical schemas ([Supply_Chain_Shipments_Aggregated_transformed.csv](dataset/Supply_Chain_Shipments_Aggregated_transformed.csv) and [Supply_Chain_Shipment_Pricing_Dataset_transformed.csv](dataset/Supply_Chain_Shipment_Pricing_Dataset_transformed.csv)):

| Field | Data Type | Description |
|---|---|---|
| `asn_dn_num` | `string` | Unique Advance Shipment Notice / Delivery Note identifier (`7,030` unique shipments) |
| `fulfill_via` | `string` | Fulfillment pathway (`From RDC` regional warehouse vs. `Direct Drop` from vendor) |
| `shipment_mode` | `string` | Transport mode (`Air`, `Truck`, `Air Charter`, `Ocean`, or `Unknown` for 2006–2008) |
| `vendor_inco_term` | `string` | Commercial delivery terms (`EXW`, `DDP`, `FCA`, `CIP`, `N/A - From RDC`, etc.) |
| `primary_product_group` | `string` | Commodity category (`ARV`, `HRDT`, `ANTM`, `ACT`, `MRDT`) |
| `shipment_total_value_usd` | `float64` | Total commodity value summed across all line items in an `ASN/DN` (USD) |
| `shipment_freight_usd` | `float64` | Numeric freight cost at shipment grain (USD); `NaN` when bundled or invoiced separately |
| `freight_cost_status` | `string` | Freight classification (`Numeric`, `Freight Included in Commodity Cost`, `Invoiced Separately`) |
| `shipment_weight_kg` | `float64` | Total recorded shipment weight in kilograms (`Numeric` or `Weight Captured Separately`) |
| `freight_pct_of_value` | `float64` | Shipment freight cost divided by total commodity value ($\times 100\%$) |
| `freight_per_kg_usd` | `float64` | Shipment freight cost divided by shipment weight (`USD/kg`) |
| `delivery_delay_days` | `int64` | Actual `delivered_to_client_date` minus `scheduled_delivery_date` in calendar days |
| `is_on_time` | `boolean` | `True` when `delivery_delay_days <= 0` (early or exact on-time arrival) |

## Data Pipeline & ETL

The project runs an automated, reproducible Python ETL and serving pipeline that transforms raw CSV procurement records into dual-grain analytical tables, precomputed summary statistics, and live API responses powering the interactive frontend.

```mermaid
flowchart LR
    A["Raw CSV (10,324 x 33)"] --> B["Python Cleaning & Parsing"]
    B --> C["Cleaned CSV (10,324 x 46)"]
    C --> D["Dual-Grain Transformation"]
    D --> E["Line-Item CSV (10,324 x 69)"]
    D --> F["Shipment CSV (7,030 x 45)"]
    D --> G["SciPy Statistical Engine"]
    G --> H["analysis_summary.json"]
    F --> I["FastAPI Analytics Backend"]
    E --> I
    H --> I
    I --> J["Next.js + Recharts Dashboard"]
```

1. **Extract & Profile:** [script/analysis.py](script/analysis.py) ingests `Supply_Chain_Shipment_Pricing_Dataset.csv` and profiles missingness, duplicates, and primary-key uniqueness.
2. **Clean & Standardize:** Column names, mixed date formats, and text/cross-reference freight and weight columns are parsed into explicit numeric and status columns (`_cleaned.csv`).
3. **Transform & Aggregate:** Line-item records are enriched with schedule deltas and aggregated by `asn_dn_num` into the `7,030`-row shipment table (`_transformed.csv` files).
4. **Statistical Testing & Export:** Non-parametric hypothesis tests and reconciled KPI breakdowns are serialized to [analysis_summary.json](script/outputs/analysis_summary.json).
5. **API & Dashboard Serving:** [main.py](dashboard/python/backend/main.py) caches the transformed CSVs and exposes filtered `/api/dashboard`, `/api/shipments`, and `/api/shipments/export` endpoints consumed by the Next.js frontend.

## Dashboard

The interactive dark-mode analytics dashboard provides supply chain executives, procurement leads, and country operations teams with real-time visibility into commodity spend, freight efficiency ratios, schedule adherence, and statistical diagnostics across all 43 countries and 73 vendors. Built with a FastAPI analytical backend and a Next.js + Recharts frontend, the interface bridges rigorous statistical testing with operational drill-down.

![Global Health Supply Chain Analytics Dashboard](dashboard/exports/dashboard_full-page.png)

The full-page executive overview (`Ringkasan` tab) organizes six high-contrast KPI cards at the top beneath a sticky 6-control global filter bar, followed by dual-axis annual commodity/freight/OTD trends, a multi-metric transport mode comparison chart, a Top-10 country freight spend bar chart, and an operational `fulfill_via × shipment_mode` trade-off matrix. Additional sidebar views (`Tren Kinerja`, `Segmen & Rute`, `Distribusi & Statistik`, `Detail Data`, and `Insights & Rekomendasi`) expose quarterly dynamics, country/vendor benchmarks, delay histograms, Spearman correlation heatmaps, searchable shipment tables, and prioritized recommendations.

**Key Performance Indicators (KPIs):**
- **Total Commodity Value:** `$1.63B` (`$1,627,584,457.29`) across `7,030` unique shipments (`10,324` line items) in `43` countries.
- **Total Numeric Freight Cost:** `$68.82M` (`$68,817,849.41`) across `6,198` numerically billed shipments (`$5,870` median shipment freight; `$2.41M` insurance).
- **Aggregate Freight-to-Value Ratio:** `4.53%` of covered commodity value (`$1,518.98M`), with a per-shipment median ratio of `8.76%` and median tariff of `$7.26/kg`.
- **Shipment On-Time Delivery (OTD) Rate:** `88.56%` at shipment grain (`88.51%` line-item grain), with `804` late shipments and `-4.78` days mean schedule variance.
- **Fulfillment Channel OTD Comparison:** `83.84%` (`From RDC`, `3.41%` freight intensity) vs. `93.09%` (`Direct Drop`, `6.82%` freight intensity; $\chi^2$ $p = 5.70 \times 10^{-34}$).

**Interactive Features & Slicers:**
- **Global Filter Bar:** Real-time backend-filtered selectors for `Year From`, `Year To` (`2006`–`2015`), `Fulfillment Channel`, `Shipment Mode`, `Product Group`, and `Country (43)` with a one-click `Reset` button.
- **Multi-View Sidebar Navigation:** Six dedicated analytical views (`Ringkasan`, `Tren Kinerja`, `Segmen & Rute`, `Distribusi & Statistik`, `Detail Data`, and `Insights & Rekomendasi`).
- **Searchable Shipment Ledger & CSV Export:** Live search by `ASN/DN`, `PO`, `Country`, or `Vendor`, delivery status filtering, 8-column sorting, pagination, and filtered CSV download via `/api/shipments/export`.

**Deliverable & Access Links:**
- **Dashboard Backend API:** [dashboard/python/backend/main.py](dashboard/python/backend/main.py)
- **Dashboard Frontend Application:** [dashboard/python/frontend/src/app/page.tsx](dashboard/python/frontend/src/app/page.tsx)
- **API Automated Test Suite:** [dashboard/python/backend/test_api.py](dashboard/python/backend/test_api.py)
- **Headless Capture Script:** [script/capture_dashboard.mjs](script/capture_dashboard.mjs)

## Data Visualizations

The end-to-end analytical narrative and quantitative evidence are presented across 15 structured visual slides (`Slide 01` through `Slide 15`) designed to communicate business context, methodological rigor, statistical findings, and prioritized corridor actions.

### Slide 01 — Cover Slide & Study Scope

![Slide 01 — Cover Slide & Study Scope](screenshots/Slide%2001.webp)

The opening cover slide establishes the official scope of the investigation, covering global health commodity shipments from May 2006 through September 2015. It frames the analysis as an evidence-driven audit of freight cost efficiency and delivery schedule reliability across international procurement corridors.

### Slide 02 — Executive Summary & Channel Trade-Off

![Slide 02 — Executive Summary & Channel Trade-Off](screenshots/Slide%2002.webp)

The executive summary synthesizes the top-line operational scale—`$1.63B` in commodity value across `7,030` `ASN/DN` shipments in `43` countries, `$68.82M` in numeric freight (`4.53%` of covered value; `$5,869.66` median), and an `88.56%` shipment OTD rate. The adjacent comparison chart visually highlights the core structural tension: `From RDC` halves freight intensity compared with `Direct Drop` (`3.41%` vs. `6.82%`), yet `Direct Drop` leads OTD by `9.25` percentage points (`93.09%` vs. `83.84%`).

### Slide 03 — Business Context & Stockout Prevention

![Slide 03 — Business Context & Stockout Prevention](screenshots/Slide%2003.webp)

This slide frames the dual operational mandate behind global health logistics: controlling freight budget burn without triggering life-threatening stockouts of `ARV`, `HRDT`, and antimalarial therapies. It connects transport mode selection and channel routing directly to therapy continuity at local recipient clinics.

### Slide 04 — Five Core Analytical Questions

![Slide 04 — Five Core Analytical Questions](screenshots/Slide%2004.webp)

Five structured research pillars guide the investigation from macro KPI benchmarking (`01`) and multi-year trends (`02`) to channel/mode trade-offs (`03`), product/country/vendor hotspots (`04`), and statistical determinants of freight cost and delay (`05`). Organizing the study around these five questions ensures every metric directly informs procurement and routing decisions.

### Slide 05 — Dataset Coverage & Dual Granularity

![Slide 05 — Dataset Coverage & Dual Granularity](screenshots/Slide%2005.webp)

The dataset overview documents the structural geometry of the source log: `10,324` line-item rows across `33` columns rolling up into `7,030` unique `ASN/DN` shipments spanning `5` product groups and `43` countries. It also explicitly flags that calendar year `2015` is partial (ending September 14, 2015) so stakeholders do not misinterpret partial-year totals as demand contraction.

### Slide 06 — Data Quality & 100% Source Reconciliation

![Slide 06 — Data Quality & 100% Source Reconciliation](screenshots/Slide%2006.webp)

This visual workflow summarizes the four non-destructive quality controls applied before modeling: resolving `2,445` cross-referenced lines via `first_line_designation=True`, labeling `360` early missing modes as `Unknown`, preserving `832` non-numeric freight contracts without zero-imputation, and verifying a `100%` reconciliation rate back to raw source totals.

### Slide 07 — Statistical Methodology for Right-Skewed Data

![Slide 07 — Statistical Methodology for Right-Skewed Data](screenshots/Slide%2007.webp)

Because shipment freight (`skewness = 4.69`), weight (`skewness = 42.51`), and per-shipment freight ratios exhibit extreme positive tails, the analytical pipeline adopts median and IQR benchmarks alongside non-parametric inference. Kruskal-Wallis H, Mann-Whitney U, Chi-Square ($\chi^2$), and Spearman rank correlation ($\rho$) tests ensure valid statistical comparisons without normality assumptions.

### Slide 08 — Overall Performance & 2006–2015 Trajectory

![Slide 08 — Overall Performance & 2006–2015 Trajectory](screenshots/Slide%2008.webp)

Six KPI cards present overall performance alongside a dual-series annual trajectory tracking commodity value (`$M`) and shipment OTD (`%`) from `2006` through `2015*`. While procurement volume surged nearly `4.5×` from `2007` (`$59.64M`) to a `2014` peak (`$265.67M`), OTD declined from above `96%` in `2006–2009` to a trough of `78.14%` in `2011` and `81.61%` in `2014`.

### Slide 09 — Channel × Mode Reliability Trade-Off

![Slide 09 — Channel × Mode Reliability Trade-Off](screenshots/Slide%2009.webp)

Cross-tabulating fulfillment channel and transport mode reveals that **`From RDC + Truck`** (`$578.47M` commodity value, `$2.51/kg` median tariff) suffers the lowest OTD at **`76.35%`**, while **`Direct Drop + Ocean`** (`80.43%` OTD) averages **`+6.88` days** of delay. By contrast, **`Direct Drop + Air`** achieves **`94.20%` OTD**, with Chi-Square ($p = 5.70 \times 10^{-34}$) and Kruskal-Wallis ($p = 4.45 \times 10^{-91}$) confirming highly significant segment differences.

### Slide 10 — Air Freight & HRDT Cost Concentration

![Slide 10 — Air Freight & HRDT Cost Concentration](screenshots/Slide%2010.webp)

Two comparative bar charts demonstrate how freight expenditure concentrates heavily in air transport and diagnostic kits: `Air` accounts for **`62.54%`** of total freight spend (`$43.04M`), and `HRDT` carries an **`8.76%`** freight-to-value ratio—more than double `ARV` (`3.87%`). Notably, four of the five single largest freight bills (`$152K–$289K`) were `Direct Drop` air shipments of `HRDT` to East African destinations.

### Slide 11 — Country & Vendor Hotspots & Spearman Determinants

![Slide 11 — Country & Vendor Hotspots & Spearman Determinants](screenshots/Slide%2011.webp)

Geographic and vendor breakdowns highlight sharp performance disparities: **Nigeria** absorbs **`20.73%`** of global freight spend (`$14.27M`), while high-volume delay hotspots include **Burundi (`70.49%` OTD)**, **DRC (`78.76%` OTD, `15.89%` freight ratio)**, and **South Africa (`80.90%` OTD)**. Among `Direct Drop` vendors, **MYLAN (`99.20%`)** and **HETERO (`98.99%`)** substantially outperform **Aurobindo (`82.99%`)**, while **SHANGHAI KEHUA (`KHB`)** exhibits an extreme `32.54%` freight ratio; Spearman tests confirm weight ($\rho = 0.7423$) and value ($\rho = 0.7091$) drive freight cost, whereas delay is virtually uncorrelated with shipment size.

### Slide 12 — Three Operational Business Implications

![Slide 12 — Three Operational Business Implications](screenshots/Slide%2012.webp)

Synthesizing the quantitative evidence into operational risk, this slide isolates three urgent implications: severe stockout exposure from `230` line items delayed beyond `30` days (up to `192` days), budget strain from reactive `HRDT` air freight, and the necessity of corridor-specific SLA buffers rather than uniform global shipping policies.

### Slide 13 — Prioritized Action Plan (P1 & P2)

![Slide 13 — Prioritized Action Plan (P1 & P2)](screenshots/Slide%2013.webp)

The roadmap sequences four actionable interventions by urgency and implementation horizon: `P1` land-transit SLA audits and realistic lead-time buffers on `From RDC + Truck` (`0–30` days), `P1` scheduled `HRDT` batch consolidation (`0–60` days), `P2` quarterly vendor OTD/freight scorecards (`30–90` days), and `P2` mandatory unbundled freight invoicing on `DDP`/`CIP` contracts (`30–90` days).

### Slide 14 — Corridor Governance & Monthly Monitoring Cadence

![Slide 14 — Corridor Governance & Monthly Monitoring Cadence](screenshots/Slide%2014.webp)

To sustain performance gains, this governance blueprint anchors operational reviews on three monthly indicators—`Shipment OTD %`, `Delay >30 days`, and `Freight / kg`—paired with a four-milestone monthly cycle from Week 1 data refresh and validation through month-end executive review.

### Slide 15 — Appendix: Formulas, Statistical Tests & Limitations

![Slide 15 — Appendix: Formulas, Statistical Tests & Limitations](screenshots/Slide%2015.webp)

The final reference slide documents exact KPI formulas, the four non-parametric statistical tests employed, and four material analytical boundaries: partial `2015` coverage (through September 14), absence of internal RDC warehousing costs, non-numeric freight contract exclusions (`832` ASNs), and observational association rather than causal proof.

## Key Findings & Insights

Analysis of all `7,030` unique shipments and `10,324` line items yields five core evidence-based findings:
- **Significant Cost-Reliability Trade-Off Across Channels:** `From RDC` transports `66.69%` of total commodity value (`$1,085.37M`) at half the freight intensity (`3.41%` vs. `6.82%` for `Direct Drop`), yet generates `69.15%` of all late shipments (`83.84%` vs. `93.09%` OTD; $\chi^2 = 147.64, p = 5.70 \times 10^{-34}$).
- **Concentrated Corridor Bottlenecks:** `From RDC + Truck` (`1,222` ASNs, `$578.47M`) achieves a low median tariff (`$2.51/kg`) but records the lowest OTD (`76.35%`), while `Direct Drop + Ocean` (`322` ASNs) records `80.43%` OTD with `+6.88` days mean delay.
- **Disproportionate Air & HRDT Cost Burden:** `Air` absorbs `62.54%` of all numeric freight spend (`$43.04M`), and `HRDT` (`13.11%` of commodity value) absorbs `25.56%` of total freight (`$17.59M`; `8.76%` ratio vs. `3.87%` for `ARV`, median `$14.79/kg`).
- **Geographic & Vendor Dispersion:** Nigeria accounts for `20.73%` of global freight (`$14.27M`). Among countries with $\ge 30$ ASNs, Burundi (`70.49%` OTD), Congo DRC (`78.76%` OTD, `15.89%` freight ratio), and South Africa (`80.90%` OTD) lag benchmarks such as Vietnam (`98.75%` OTD). Among `Direct Drop` vendors, MYLAN (`99.20%`) and HETERO (`98.99%`) outperform Aurobindo (`82.99%`), while SHANGHAI KEHUA (`KHB`) records a `32.54%` freight ratio.
- **Weight & Value Drive Cost, Not Delay:** Spearman rank correlations confirm strong positive associations between freight cost and weight ($\rho = 0.7423$) and value ($\rho = 0.7091$), whereas `delivery_delay_days` shows virtually zero correlation with shipment value ($\rho = -0.0084$) or freight spend ($\rho = -0.0403$).

| Finding | Evidence / Metric | Interpretation |
|---|---|---|
| Overall Network Scale & OTD | `$1.63B` value; `$68.82M` numeric freight (`4.53%`); `88.56%` shipment OTD | High overall reliability, but `804` late ASNs (`230` line items `>30` days late) create targeted stockout risk |
| `From RDC` vs. `Direct Drop` | `83.84%` vs. `93.09%` OTD ($\chi^2 p = 5.70 \times 10^{-34}$); `$5.05` vs. `$10.12/kg` | RDC consolidation halves unit freight cost but doubles schedule failure risk without buffer adjustments |
| `From RDC + Truck` Bottleneck | `76.35%` OTD across `1,222` ASNs (`$578.47M` value) | Lowest reliability of any major segment, concentrated in high-value African overland corridors |
| `HRDT` Freight Intensity | `8.76%` freight-to-value (`$17.59M`); `$14.79/kg`; top bills `$152K–$289K` | Emergency air transport and cold-chain/bulk diagnostic packaging drive `2.26×` higher freight intensity than `ARV` |
| Delay Independence from Order Size | Spearman $\rho = -0.0084$ (value vs. delay); $\rho = -0.0403$ (freight vs. delay) | Delays stem from corridor routing, transport mode, and vendor execution—not order monetary size |

## Reporting & Business Recommendations

Overall, the global health supply chain demonstrates disciplined macro freight efficiency (`4.10%–5.51%` annual freight-to-value ratio despite a `4.5×` scale expansion between `2007` and `2014`), yet suffers from localized reliability deficits on `From RDC + Truck` and `Direct Drop + Ocean` lanes alongside high air-freight dependency for `HRDT`. Balancing cost and clinic continuity requires targeted corridor governance rather than blanket mode shifts:

1. **Audit Land-Transit SLAs & Recalibrate Buffers on `From RDC + Truck` (`P1 — High`):** Review RDC dispatch capacity and add realistic transit buffers to `scheduled_delivery_date` across Burundi, Congo DRC, South Africa, and Mozambique to lift `From RDC + Truck` OTD from `76.35%` toward $\ge 85\%$ and curtail `>30`-day tail delays.
2. **Consolidate Routine `HRDT` Batches Away from Reactive Air Freight (`P1 — High`):** Separate routine `HRDT` replenishment from emergency orders by shifting predictable demand to scheduled `Air Charter` or `Ocean` consolidations and renegotiating freight terms with high-ratio vendors (`SHANGHAI KEHUA` at `32.54%`), targeting an indicative `HRDT` freight ratio reduction from `8.76%` toward `6.5%–7.0%`.
3. **Institute a Quarterly Vendor Performance Scorecard (`P2 — Medium`):** Adopt `MYLAN` (`99.20%` OTD) and `HETERO` (`98.99%` OTD) scheduling practices as contractual benchmarks while conducting root-cause corrective reviews with underperforming suppliers such as `Aurobindo` (`82.99%` OTD) and `Orgenics` (`$17.23/kg`).
4. **Mandate Unbundled Freight Reporting on `DDP`/`CIP` Contracts (`P2 — Medium`):** Eliminate the `832`-shipment (`11.83%`) cost visibility blind spot by requiring explicit freight line-item breakdowns on `Freight Included in Commodity Cost` and `Invoiced Separately` vendor invoices for full landed-cost auditing.

## Analysis Presentation

The analytical findings, statistical tests, and corridor recommendations are compiled into a 15-slide executive presentation available in both editable PowerPoint and portable PDF formats inside [presentation/](presentation/):

- **Presentation Scope:** Covers the executive summary (`Slide 02`), business problem (`Slide 03–04`), dataset and cleaning audit (`Slide 05–06`), non-parametric methodology (`Slide 07`), longitudinal and segment findings (`Slide 08–11`), strategic implications and action roadmap (`Slide 12–13`), monthly governance cadence (`Slide 14`), and technical appendix (`Slide 15`).
- **PowerPoint Deck (`.pptx`):** [Global Health Supply Chain Freight Cost & Delivery Performance Analysis.pptx](presentation/Global%20Health%20Supply%20Chain%20Freight%20Cost%20%26%20Delivery%20Performance%20Analysis.pptx)
- **PDF Deck (`.pdf`):** [Global Health Supply Chain Freight Cost & Delivery Performance Analysis.pdf](presentation/Global%20Health%20Supply%20Chain%20Freight%20Cost%20%26%20Delivery%20Performance%20Analysis.pdf)

## Reproducibility & Execution

All data cleaning, dual-grain transformations, statistical hypothesis tests, API endpoints, and dashboard visualizations can be reproduced locally from the repository root:

1. **Install Python dependencies and execute the analytical pipeline:**
   ```powershell
   pip install -r script/requirements.txt
   python script/analysis.py
   ```
   This generates the cleaned and transformed CSVs in `dataset/` along with reconciled metrics in `script/outputs/analysis_summary.json`.

2. **Start the FastAPI analytical backend (`http://127.0.0.1:8000`) and run API tests:**
   ```powershell
   cd dashboard/python/backend
   python -m pytest test_api.py
   uvicorn main:app --host 127.0.0.1 --port 8000
   ```

3. **Install frontend dependencies and launch the Next.js dashboard (`http://localhost:3000`):**
   ```powershell
   cd dashboard/python/frontend
   npm install
   npm run dev
   ```

## Contributing

Contributions to enhance analytical modules, extend corridor visualizations, or improve dashboard responsiveness are welcome. Please follow this standard workflow:

1. Fork the repository.
2. Create a feature branch for your change (`git checkout -b feat/your-feature`).
3. Make your changes while preserving dataset reconciliation integrity.
4. Validate or test the changes (`python script/analysis.py`, backend `pytest`, and `npm run build`).
5. Commit and push the branch to your fork.
6. Open a pull request with a clear explanation of the changes.

## License

This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.

## Author & Contact

**Yohanes Dimas Pratama**

- GitHub: [github.com/weztcy](https://github.com/weztcy)
- Portfolio: [yohanesdimas.com](https://yohanesdimas.com)
- LinkedIn: [linkedin.com/in/yohanes-dimas](https://www.linkedin.com/in/yohanes-dimas)
