# Portfolio Project Data — Global Health Supply Chain Freight Cost & Delivery Performance Analysis

- **Category:** `data-analysis` (`Data Analytics`)
- **Accent Color:** `emerald`
- **Target Assets Folder:** `public/images/projects/global_health_supply_chain/`
- **Required Local Images:** `banner.webp`, `slide01.webp` .. `slide15.webp`

## TypeScript Data (`ProjectCaseStudy`)

```typescript
{
  "id": "global-health-supply-chain-freight-cost-delivery-performance-analysis",
  "code": "PRO-93 // DA-21",
  "title": "Global Health Supply Chain Freight Cost & Delivery Performance Analysis",
  "category": "data-analysis",
  "categoryLabel": "Data Analytics",
  "year": "2026",
  "status": "Completed",
  "accentColor": "emerald",
  "repoUrl": "https://github.com/weztcy/Global-Health-Supply-Chain-Freight-Cost-Delivery-Performance-Analysis",
  "license": "MIT License",
  "banner": "/images/projects/global_health_supply_chain/banner.webp",
  "summary": "Audits $1.63B in global health shipments across 43 countries, uncovering freight cost drivers, mode trade-offs, and corridor delivery bottlenecks.",
  "projectDescription": "An end-to-end Python analytics pipeline and interactive Next.js plus FastAPI dashboard evaluating $1.63B in global health commodities, $68.82M in numeric freight spend, and 88.56% on-time delivery across 7,030 unique shipments, 43 countries, and 73 vendors.",
  "architectureSummary": "Raw CSV -> Python Cleaning & Dual-Grain ETL -> SciPy Statistical Engine -> FastAPI Backend -> Next.js Recharts Dashboard",
  "techStack": [
    "Python",
    "Pandas",
    "NumPy",
    "SciPy",
    "FastAPI",
    "Uvicorn",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "Recharts"
  ],
  "telemetryMatrix": {
    "projectType": "Code-Based Analytics & BI Dashboard",
    "targetPlatform": "Python Pipeline + Next.js Web App",
    "primaryDomain": "Global Health Supply Chain Logistics",
    "architecturePipeline": "Dual-Grain ETL -> FastAPI -> Recharts",
    "testingAndAudit": "Verified",
    "projectStatus": "Completed",
    "projectYear": "2026"
  },
  "dataAnalyticsProjectInfo": {
    "projectType": "Supply Chain Freight & Delivery Analytics",
    "developmentStatus": "Completed",
    "analysisYear": "2026",
    "dataDomain": "Global Health Logistics & Procurement",
    "projectCategory": "Data Analytics"
  },
  "dataAnalyticsBusinessContext": "Global health programs must balance freight cost efficiency against on-time delivery reliability across 43 countries so limited procurement budgets reach more patients without triggering stockouts of antiretroviral drugs, rapid HIV tests, and antimalarials.",
  "dataAnalyticsAnalyticalObjectives": [
    {
      "title": "Dual-Grain Financial & Schedule Benchmarking",
      "description": "Measure total commodity value, numeric freight and insurance spend, freight intensity ratios, and on-time delivery rates across both line-item and unique shipment granularities without double counting.",
      "targetMetric": "100% Source Reconciliation"
    },
    {
      "title": "Longitudinal Volume & Reliability Tracking",
      "description": "Evaluate annual (2006–2015) and quarterly (38 quarters) shifts in procurement scale, freight expenditure, and schedule adherence while flagging partial 2015 coverage.",
      "targetMetric": "Annual & Quarterly OTD %"
    },
    {
      "title": "Fulfillment Channel & Transport Mode Trade-Off Analysis",
      "description": "Compare From RDC against Direct Drop and evaluate Air, Truck, Air Charter, and Ocean modes across unit freight tariffs and delivery reliability.",
      "targetMetric": "Channel & Mode OTD vs $/kg"
    },
    {
      "title": "Product, Country & Vendor Hotspot Identification",
      "description": "Pinpoint commodity groups, Incoterms, recipient countries, and suppliers driving disproportionate freight ratios or chronic late deliveries.",
      "targetMetric": "Freight % of Value & Delay Days"
    },
    {
      "title": "Statistical Determinant & Correlation Testing",
      "description": "Test monotonic relationships and cross-group differences between shipment weight, commodity value, freight spend, and delivery delay using non-parametric inference.",
      "targetMetric": "Spearman Rho & Test p-values"
    }
  ],
  "dataAnalyticsDatasetOverview": {
    "dataSource": "Global Health Supply Chain Shipment & Pricing Dataset (SCMS)",
    "dataPeriod": "May 2006 – September 2015 (2015 partial through Sep 14)",
    "recordsCount": "10,324 Line Items / 7,030 Unique Shipments",
    "variablesCount": "33 Raw / 69 Line Transformed / 45 Shipment Transformed",
    "description": "Procurement and shipment ledger covering PQ, PO/SO, and ASN/DN milestones for ARV, HRDT, ANTM, ACT, and MRDT commodities across 43 recipient countries, 73 vendors, two fulfillment channels, and four transport modes."
  },
  "dataAnalyticsDataPreparation": [
    {
      "step": "01",
      "title": "Cross-Reference & Non-Numeric Freight Parsing",
      "description": "Decomposed string freight and weight columns into numeric float64 values, status labels (Included in Commodity Cost, Invoiced Separately), and 2,445 validated ID#: cross-reference keys.",
      "badge": "Zero Double Counting"
    },
    {
      "step": "02",
      "title": "Structured Missingness & Date Standardization",
      "description": "Labeled 360 missing 2006–2008 shipment modes as Unknown, separated Pre-PQ Process and N/A - From RDC date tags, and normalized all delivery dates to ISO YYYY-MM-DD.",
      "badge": "100% Date Parse"
    },
    {
      "step": "03",
      "title": "Edge-Case & Duplicate Flagging",
      "description": "Flagged 4 non-ID duplicate pairs, 17 zero-value donation items, and 1 zero-weight record via boolean audit columns while retaining all 10,324 source rows.",
      "badge": "Non-Destructive Audit"
    },
    {
      "step": "04",
      "title": "Dual-Grain Aggregation & Ratio Engineering",
      "description": "Rolled up line items into 7,030 unique ASN/DN shipments, engineered delivery delay, delay buckets, proportional allocated freight, freight % of value, and freight per kg.",
      "badge": "Dual-Grain ETL"
    }
  ],
  "analyticalMethodology": {
    "summary": "Because freight cost, shipment weight, and freight-to-value ratios exhibit extreme right-skewness, the pipeline pairs median and IQR benchmarks with non-parametric Kruskal-Wallis H, Mann-Whitney U, Chi-Square, and Spearman rank tests at alpha 0.05 across all segments.",
    "methods": [
      {
        "name": "Dual-Grain Reconciliation & Value-Weighted Ratios",
        "description": "Isolated freight cost aggregation strictly to unique ASN/DN shipments while verifying zero-cent reconciliation across raw, shipment, and allocated line-item tables.",
        "badge": "Data Integrity"
      },
      {
        "name": "Kruskal-Wallis H & Mann-Whitney U Testing",
        "description": "Evaluated freight cost distribution differences across transport modes and between From RDC and Direct Drop fulfillment channels without normality assumptions.",
        "badge": "Non-Parametric"
      },
      {
        "name": "Chi-Square Contingency & Cross-Tabulation",
        "description": "Tested on-time delivery independence across fulfillment pathways, transport modes, and the 10-cell channel-by-mode operational matrix.",
        "badge": "Categorical Inference"
      },
      {
        "name": "Spearman Rank Correlation Matrix",
        "description": "Quantified monotonic associations among shipment weight, commodity value, line count, freight spend, and delivery delay days across 6,175 complete shipments.",
        "badge": "Rank Correlation"
      }
    ]
  },
  "analysisWorkflow": {
    "summary": "End-to-end 10-stage analytical workflow progressing from business framing and raw data profiling through Python statistical modeling, interactive dashboarding, and executive presentation.",
    "steps": [
      {
        "stepNumber": "01",
        "phase": "Business Framing",
        "title": "Business Understanding",
        "description": "Defined cost-versus-reliability problem statements, KPI formulas, stakeholders, and five analytical questions across global health corridors."
      },
      {
        "stepNumber": "02",
        "phase": "Data Discovery",
        "title": "Data Understanding & Inspection",
        "description": "Mapped dual line-item and ASN/DN shipment granularity, 33 source columns, and geographic/product coverage across 43 countries."
      },
      {
        "stepNumber": "03",
        "phase": "Quality Audit",
        "title": "Data Profiling & Quality Assessment",
        "description": "Quantified extreme right-skewness, 360 early missing shipment modes, 832 non-numeric freight contracts, and IQR outlier profiles."
      },
      {
        "stepNumber": "04",
        "phase": "Data Engineering",
        "title": "Data Cleaning",
        "description": "Parsed numeric freight/weight fields, verified 2,445 cross-reference IDs, standardized ISO dates, and exported a 46-column cleaned dataset."
      },
      {
        "stepNumber": "05",
        "phase": "Feature Engineering",
        "title": "Data Transformation & Preparation",
        "description": "Constructed 69-column line-item and 45-column shipment tables with delay buckets, allocated freight, and unit cost ratios."
      },
      {
        "stepNumber": "06",
        "phase": "Exploration",
        "title": "Exploratory Data Analysis (EDA)",
        "description": "Uncovered channel-by-mode reliability disparities, 2006–2015 volume expansion, and HRDT air-freight cost concentration."
      },
      {
        "stepNumber": "07",
        "phase": "Inference",
        "title": "Statistical Analysis",
        "description": "Executed Kruskal-Wallis, Mann-Whitney U, Chi-Square, and Spearman correlation tests to validate segment gaps and cost drivers."
      },
      {
        "stepNumber": "08",
        "phase": "BI Engineering",
        "title": "Data Visualization",
        "description": "Built a 6-tab Next.js and FastAPI interactive dashboard with dynamic filters, Recharts visuals, and verified full-page exports."
      },
      {
        "stepNumber": "09",
        "phase": "Synthesis",
        "title": "Insight Generation & Interpretation",
        "description": "Translated statistical outputs into quantified corridor bottlenecks, stockout risk profiles, and prioritized action plans."
      },
      {
        "stepNumber": "10",
        "phase": "Delivery",
        "title": "Reporting & Business Recommendation",
        "description": "Delivered 10 technical workflow reports alongside a 15-slide executive presentation in PPTX and PDF formats."
      }
    ]
  },
  "dataAnalyticsPresentationSlides": [
    {
      "slideNumber": 1,
      "title": "Cover Slide & Analytical Scope (2006–2015)",
      "imageUrl": "/images/projects/global_health_supply_chain/slide01.webp"
    },
    {
      "slideNumber": 2,
      "title": "Executive Summary & Channel Trade-Off",
      "imageUrl": "/images/projects/global_health_supply_chain/slide02.webp"
    },
    {
      "slideNumber": 3,
      "title": "Business Context & Stockout Prevention",
      "imageUrl": "/images/projects/global_health_supply_chain/slide03.webp"
    },
    {
      "slideNumber": 4,
      "title": "Five Core Analytical Questions",
      "imageUrl": "/images/projects/global_health_supply_chain/slide04.webp"
    },
    {
      "slideNumber": 5,
      "title": "Dataset Coverage & Dual Granularity",
      "imageUrl": "/images/projects/global_health_supply_chain/slide05.webp"
    },
    {
      "slideNumber": 6,
      "title": "Data Quality & 100% Source Reconciliation",
      "imageUrl": "/images/projects/global_health_supply_chain/slide06.webp"
    },
    {
      "slideNumber": 7,
      "title": "Non-Parametric Statistical Methodology",
      "imageUrl": "/images/projects/global_health_supply_chain/slide07.webp"
    },
    {
      "slideNumber": 8,
      "title": "Overall KPI Performance & 2006–2015 Trend",
      "imageUrl": "/images/projects/global_health_supply_chain/slide08.webp"
    },
    {
      "slideNumber": 9,
      "title": "Fulfillment Channel & Transport Mode Trade-Off",
      "imageUrl": "/images/projects/global_health_supply_chain/slide09.webp"
    },
    {
      "slideNumber": 10,
      "title": "Air Freight & HRDT Cost Pressure Concentration",
      "imageUrl": "/images/projects/global_health_supply_chain/slide10.webp"
    },
    {
      "slideNumber": 11,
      "title": "Country Hotspots, Vendor OTD & Spearman Determinants",
      "imageUrl": "/images/projects/global_health_supply_chain/slide11.webp"
    },
    {
      "slideNumber": 12,
      "title": "Three Operational Business Implications",
      "imageUrl": "/images/projects/global_health_supply_chain/slide12.webp"
    },
    {
      "slideNumber": 13,
      "title": "Prioritized Action Roadmap (P1 & P2)",
      "imageUrl": "/images/projects/global_health_supply_chain/slide13.webp"
    },
    {
      "slideNumber": 14,
      "title": "Corridor Governance & Monthly Monitoring Cadence",
      "imageUrl": "/images/projects/global_health_supply_chain/slide14.webp"
    },
    {
      "slideNumber": 15,
      "title": "Appendix: KPI Formulas, Statistical Tests & Limitations",
      "imageUrl": "/images/projects/global_health_supply_chain/slide15.webp"
    }
  ],
  "dataAnalyticsKeyFindings": [
    {
      "metricValue": "$1.63B",
      "metricLabel": "Total Commodity Value",
      "title": "Massive Procurement Scale Across 7,030 Unique Shipments",
      "description": "Delivered 10,324 line items across 43 recipient countries and 73 vendors, expanding 4.5x from $59.64M in 2007 to a $265.67M annual peak in 2014.",
      "impactTag": "Network Scale"
    },
    {
      "metricValue": "88.56%",
      "metricLabel": "Shipment OTD Rate",
      "title": "Significant Reliability Gap Between Fulfillment Channels",
      "description": "Direct Drop achieves 93.09% shipment OTD compared with 83.84% for From RDC (Chi-Square p = 5.70e-34), with From RDC generating 69.15% of all 804 late shipments.",
      "impactTag": "Delivery Reliability"
    },
    {
      "metricValue": "76.35%",
      "metricLabel": "From RDC + Truck OTD",
      "title": "Primary Operational Bottleneck in Overland RDC Corridors",
      "description": "Despite carrying $578.47M in commodities at a low $2.51/kg median tariff, From RDC + Truck records the lowest OTD of any major segment, alongside Direct Drop + Ocean at 80.43% OTD.",
      "impactTag": "Corridor Risk"
    },
    {
      "metricValue": "8.76%",
      "metricLabel": "HRDT Freight Ratio",
      "title": "Air Freight and Diagnostic Kits Absorb Disproportionate Spend",
      "description": "Air transport consumes 62.54% of total numeric freight ($43.04M), while HRDT incurs more than double the freight intensity of ARV (8.76% vs 3.87%), including top bills of $152K-$289K.",
      "impactTag": "Cost Concentration"
    },
    {
      "metricValue": "20.73%",
      "metricLabel": "Nigeria Freight Share",
      "title": "Sharp Geographic and Vendor Performance Disparities",
      "description": "Nigeria accounts for $14.27M of global freight; Burundi (70.49% OTD) and Congo DRC (78.76% OTD) face severe delays, while MYLAN (99.20% OTD) far outpaces Aurobindo (82.99%).",
      "impactTag": "Country & Vendor"
    },
    {
      "metricValue": "0.7423",
      "metricLabel": "Spearman Weight-Freight Rho",
      "title": "Physical Weight & Value Drive Freight Cost, Not Delay",
      "description": "Freight cost correlates strongly with weight (rho = 0.7423) and value (rho = 0.7091), whereas delivery delay shows near-zero correlation with order value (rho = -0.0084) or freight cost (rho = -0.0403).",
      "impactTag": "Cost Determinants"
    }
  ],
  "recommendationsAndConclusion": {
    "recommendations": [
      {
        "title": "Audit Land-Transit SLAs & Recalibrate RDC Truck Buffers",
        "action": "Review RDC dispatch capacity and add realistic transit buffers to scheduled delivery dates across Burundi, Congo DRC, South Africa, and Mozambique to lift From RDC + Truck OTD toward 85%+.",
        "priority": "HIGH"
      },
      {
        "title": "Consolidate Routine HRDT Shipments Off Reactive Air Freight",
        "action": "Shift predictable HRDT replenishment batches to scheduled Air Charter or Ocean lanes while renegotiating freight terms with high-ratio suppliers like SHANGHAI KEHUA (32.54% freight ratio).",
        "priority": "HIGH"
      },
      {
        "title": "Deploy Quarterly Vendor Performance Scorecards",
        "action": "Standardize scheduling benchmarks around top performers MYLAN (99.20% OTD) and HETERO (98.99% OTD) and execute corrective reviews with Aurobindo (82.99% OTD) and Orgenics ($17.23/kg).",
        "priority": "MEDIUM"
      },
      {
        "title": "Mandate Unbundled Freight Invoicing on DDP and CIP Contracts",
        "action": "Eliminate the 832-shipment non-numeric freight blind spot by requiring explicit freight cost separation on vendor invoices to enable full landed-cost auditing.",
        "priority": "STRATEGIC"
      }
    ],
    "conclusion": "While global freight expenditure remained disciplined at 4.53% of covered commodity value during a 4.5x procurement expansion, corridor governance must shift from uniform policies to targeted RDC Truck SLA buffers, scheduled HRDT consolidation, and vendor scorecards."
  },
  "dataAnalyticsSupportingFiles": [
    {
      "name": "scripts/analysis.py",
      "format": "PY"
    },
    {
      "name": "scripts/outputs/analysis_summary.json",
      "format": "JSON"
    },
    {
      "name": "dashboard/python/backend/main.py",
      "format": "PY"
    },
    {
      "name": "dashboard/python/frontend/src/app/page.tsx",
      "format": "TSX"
    },
    {
      "name": "dataset/Supply_Chain_Shipments_Aggregated_transformed.csv",
      "format": "CSV"
    },
    {
      "name": "presentation/Global Health Supply Chain Freight Cost & Delivery Performance Analysis.pptx",
      "format": "PPTX"
    },
    {
      "name": "presentation/Global Health Supply Chain Freight Cost & Delivery Performance Analysis.pdf",
      "format": "PDF"
    }
  ]
}
```
