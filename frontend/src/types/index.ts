export interface User {
  id: string;
  email: string;
  full_name: string;
  organization?: string;
  role: 'student' | 'researcher' | 'business' | 'admin';
  plan: 'free' | 'student' | 'pro';
  is_active: boolean;
  is_admin: boolean;
  analyses_count: number;
  created_at: string;
}

export interface ColumnMetadata {
  name: string;
  dtype: string;
  total_count: number;
  null_count: number;
  null_percentage: number;
  unique_count: number;
  status: 'Good' | 'Warning' | 'Attention';
  sample_values: any[];
  is_numeric: boolean;
  is_categorical: boolean;
  is_datetime: boolean;
  min_val?: number | string | null;
  max_val?: number | string | null;
  mean_val?: number | null;
  outliers_count: number;
}

export interface DataQualityAudit {
  total_records: number;
  total_columns: number;
  missing_cells: number;
  missing_percentage: number;
  duplicate_rows: number;
  duplicate_percentage: number;
  quality_score: number;
  memory_usage_kb: number;
  columns: ColumnMetadata[];
}

export interface AnalysisSession {
  id: string;
  user_id?: string | null;
  title: string;
  file_name: string;
  file_type: string;
  file_size_bytes: number;
  row_count: number;
  col_count: number;
  quality_score: number;
  is_ephemeral: boolean;
  created_at: string;
  updated_at: string;
  audit?: DataQualityAudit;
}

export interface NumericalStat {
  column: string;
  count: number;
  mean: number | null;
  median: number | null;
  mode: number | string | null;
  min: number | null;
  max: number | null;
  std: number | null;
  q25: number | null;
  q75: number | null;
  skewness: number | null;
  outliers_count: number;
}

export interface CategoricalStat {
  column: string;
  unique_count: number;
  top_categories: { name: string; count: number }[];
}

export interface SummaryStats {
  numerical: NumericalStat[];
  categorical: CategoricalStat[];
  correlations: Record<string, Record<string, number>>;
}

export interface CleaningAction {
  action_type: 'remove_duplicates' | 'drop_missing_rows' | 'impute_missing' | 'drop_columns' | 'rename_columns' | 'convert_types';
  params: Record<string, any>;
}

export interface CleaningPreview {
  original_rows: number;
  new_rows: number;
  original_cols: number;
  new_cols: number;
  original_missing: number;
  new_missing: number;
  diff_summary: string;
  preview_head: Record<string, any>[];
}

export interface AIInsights {
  session_id: string;
  dataset_title: string;
  summary: string;
  key_findings: string[];
  trends: string[];
  correlations: { pair: string; r: number; interpretation: string }[];
  potential_anomalies: string[];
  recommendations: string[];
  limitations: string[];
  confidence_level: string;
  generated_at: string;
}

export interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface PlanTier {
  id: string;
  name: string;
  price_inr: number;
  billing: string;
  features: string[];
  max_uploads_per_month: number;
  ai_insights_enabled: boolean;
  pdf_reports_enabled: boolean;
  max_file_size_mb: number;
}

export interface AdminMetrics {
  total_users: number;
  active_users: number;
  total_analyses: number;
  subscription_counts: { free: number; student: number; pro: number };
  total_revenue_inr: number;
  mrr_inr: number;
  ai_calls_count: number;
  recent_signups: any[];
  recent_analyses: any[];
}

export interface DailyTrendPoint {
  date: string;
  full_date: string;
  unique_visitors: number;
  new_visitors: number;
  returning_visitors: number;
  page_views: number;
  csv_uploads: number;
  excel_uploads: number;
  total_uploads: number;
  avg_duration_sec: number;
}

export interface SectionTimeSpent {
  section: string;
  percentage: number;
  seconds: number;
  color: string;
}

export interface RecentActivityItem {
  id: string;
  event_type: string;
  description: string;
  path: string;
  file_type?: string;
  timestamp: string;
  created_at: string;
}

export interface DashboardAnalytics {
  overview: {
    total_visitors: number;
    today_visitors: number;
    returning_visitors: number;
    new_visitors: number;
    retention_rate_pct: number;
    total_sessions: number;
    total_time_spent_seconds: number;
    avg_session_duration_seconds: number;
    total_uploads: number;
    total_records_analyzed: number;
  };
  file_formats: {
    csv_count: number;
    csv_percentage: number;
    excel_count: number;
    excel_percentage: number;
    json_count: number;
    json_percentage: number;
    total_files: number;
  };
  daily_trend: DailyTrendPoint[];
  section_time_spent: SectionTimeSpent[];
  recent_activity: RecentActivityItem[];
  monetization_readiness: {
    power_users_count: number;
    high_volume_datasets_count: number;
    projected_subscribers: number;
    projected_mrr_student: number;
    projected_mrr_pro: number;
  };
}
