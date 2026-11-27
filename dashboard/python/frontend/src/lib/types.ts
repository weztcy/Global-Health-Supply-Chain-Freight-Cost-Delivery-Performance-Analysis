export type NavTab =
  | "ringkasan"
  | "tren"
  | "segmen"
  | "distribusi"
  | "detail"
  | "insights";

export interface FilterState {
  year_from: number | "";
  year_to: number | "";
  fulfill_via: string;
  shipment_mode: string;
  product_group: string;
  country: string;
}

export interface MetadataResponse {
  project_title: string;
  date_range: { min: string; max: string };
  filters: {
    years: number[];
    fulfill_via: string[];
    shipment_mode: string[];
    product_group: string[];
    countries: string[];
  };
}

export interface GroupRow {
  name: string;
  shipments: number;
  line_items: number;
  commodity_value_usd: number | null;
  total_freight_usd: number | null;
  median_freight_usd: number | null;
  median_freight_pct: number | null;
  median_freight_per_kg: number | null;
  freight_to_covered_value_pct: number | null;
  on_time_rate_pct: number | null;
  mean_delay_days: number | null;
  late_shipments: number;
  shipments_with_freight: number;
}

export interface DashboardResponse {
  empty: boolean;
  kpis: {
    total_shipments: number;
    total_line_items: number;
    total_countries: number;
    total_vendors: number;
    total_commodity_value_usd: number;
    total_freight_usd: number;
    total_insurance_usd: number;
    shipments_with_freight: number;
    freight_pct_covered_value: number | null;
    median_freight_usd: number | null;
    median_freight_pct: number | null;
    median_freight_per_kg: number | null;
    on_time_rate_shipment_pct: number | null;
    on_time_rate_line_pct: number | null;
    late_shipments: number;
    mean_delay_days: number | null;
    median_delay_days: number | null;
    date_min: string;
    date_max: string;
  };
  trends: {
    annual: Array<{
      year: number;
      is_partial: boolean;
      shipments: number;
      commodity_value_usd: number;
      total_freight_usd: number;
      freight_pct_covered_value: number | null;
      on_time_rate_pct: number;
      median_freight_usd: number | null;
    }>;
    quarterly: Array<{
      quarter: string;
      shipments: number;
      commodity_value_usd: number;
      total_freight_usd: number;
      on_time_rate_pct: number;
    }>;
  };
  comparisons: {
    by_shipment_mode: GroupRow[];
    by_fulfill_via: GroupRow[];
    by_product_group: GroupRow[];
    by_inco_term: GroupRow[];
    by_country_top12: GroupRow[];
    by_vendor_top12: GroupRow[];
    mode_x_fulfill: Array<{
      fulfill_via: string;
      shipment_mode: string;
      shipments: number;
      commodity_value_usd: number;
      total_freight_usd: number;
      median_freight_per_kg: number | null;
      freight_pct_covered_value: number | null;
      on_time_rate_pct: number;
      mean_delay_days: number;
    }>;
  };
  distributions: {
    delay_buckets: Array<{
      bucket: string;
      shipments: number;
      commodity_value_usd: number;
    }>;
    freight_histogram: Array<{
      bin: string;
      shipments: number;
    }>;
    freight_status_mix: Array<{
      status: string;
      shipments: number;
      commodity_value_usd: number;
    }>;
    scatter_weight_vs_freight: Array<{
      asn_dn_num: string;
      country: string;
      shipment_mode: string;
      fulfill_via: string;
      weight_kg: number;
      freight_usd: number;
      value_usd: number;
      delay_days: number;
    }>;
  };
  statistics: {
    kruskal_freight_by_shipment_mode: {
      groups: string[];
      group_ns: number[];
      statistic: number;
      p_value: number;
      significant_alpha_0_05: boolean;
    };
    mannwhitney_freight_by_fulfill_via: {
      n_from_rdc: number;
      n_direct_drop: number;
      median_from_rdc: number;
      median_direct_drop: number;
      statistic: number;
      p_value: number;
      significant_alpha_0_05: boolean;
    };
    chi2_ontime_by_fulfill_via_shipment: {
      chi2: number;
      dof: number;
      p_value: number;
      significant_alpha_0_05: boolean;
    };
    chi2_ontime_by_shipment_mode_shipment: {
      chi2: number;
      dof: number;
      p_value: number;
      significant_alpha_0_05: boolean;
    };
    spearman_correlations: {
      weight_vs_freight: { n: number; rho: number; p_value: number };
      value_vs_freight: { n: number; rho: number; p_value: number };
    };
  };
  correlations: {
    n_complete_shipments: number;
    spearman: Record<string, Record<string, number>>;
    pearson: Record<string, Record<string, number>>;
  };
  diagnostics: {
    top_freight_shipments: Array<{
      asn_dn_num: string;
      country: string;
      fulfill_via: string;
      shipment_mode: string;
      primary_product_group: string;
      shipment_total_value_usd: number;
      shipment_weight_kg: number;
      shipment_freight_usd: number;
      freight_pct_of_value: number;
      delivery_delay_days: number;
      delivered_to_client_date: string;
    }>;
    top_late_shipments: Array<{
      asn_dn_num: string;
      country: string;
      fulfill_via: string;
      shipment_mode: string;
      primary_product_group: string;
      primary_vendor: string;
      shipment_total_value_usd: number;
      shipment_freight_usd: number | null;
      scheduled_delivery_date: string;
      delivered_to_client_date: string;
      delivery_delay_days: number;
    }>;
  };
}

export interface ShipmentRow {
  asn_dn_num: string;
  po_so_num: string;
  country: string;
  fulfill_via: string;
  shipment_mode: string;
  vendor_inco_term: string;
  primary_product_group: string;
  primary_vendor: string;
  scheduled_delivery_date: string;
  delivered_to_client_date: string;
  shipment_line_count: number;
  shipment_total_value_usd: number;
  shipment_weight_kg: number | null;
  shipment_freight_usd: number | null;
  freight_cost_status: string;
  freight_pct_of_value: number | null;
  delivery_delay_days: number;
  delivery_status: string;
}
