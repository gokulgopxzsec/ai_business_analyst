export interface UploadResponse {
  session_id: string;
  rows: number;
  columns: string[];
  preview: Record<string, unknown>[];
}

export interface MetricItem {
  [key: string]: any;
  revenue: number;
}

export interface Anomaly {
  type: string;
  reason: string;
  severity: string;
  details: string;
}

export interface KPIData {
  // Monetary
  total_revenue: number;
  average_order_value: number;
  top_region: string;
  worst_region: string;
  top_product: string;
  worst_product: string;
  
  // Operational
  total_orders: number;
  total_quantity: number;
  order_velocity: number;
  revenue_growth_rate: number;
  
  // Diagnostic
  std_dev_price: number;
  next_month_forecast: number;
  period_start: string;
  period_end: string;
  
  // Collections
  revenue_by_period: { period: string; revenue: number }[];
  revenue_by_region: { [key: string]: any; revenue: number }[];
  top_products_list: { [key: string]: any; revenue: number }[];
  worst_products_list: { [key: string]: any; revenue: number }[];
  anomalies: Anomaly[];
}

export interface AnalyticsResponse {
  kpis: KPIData;
  chart_data: { period: string; revenue: number }[];
}