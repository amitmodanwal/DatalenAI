import datetime
from typing import Optional, List, Dict, Any, Union
from pydantic import BaseModel, EmailStr, Field, ConfigDict

# ----------------- User Schemas -----------------
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str
    organization: Optional[str] = ""
    role: Optional[str] = "student"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    organization: Optional[str] = ""
    role: str
    plan: str
    is_active: bool
    is_admin: bool
    analyses_count: int
    created_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# ----------------- Analysis & Quality Audit Schemas -----------------
class ColumnMetadata(BaseModel):
    name: str
    dtype: str
    total_count: int
    null_count: int
    null_percentage: float
    unique_count: int
    status: str # "Good", "Warning", "Attention"
    sample_values: List[Any] = []
    is_numeric: bool
    is_categorical: bool
    is_datetime: bool
    min_val: Optional[Union[float, int, str]] = None
    max_val: Optional[Union[float, int, str]] = None
    mean_val: Optional[float] = None
    outliers_count: int = 0

class DataQualityAudit(BaseModel):
    total_records: int
    total_columns: int
    missing_cells: int
    missing_percentage: float
    duplicate_rows: int
    duplicate_percentage: float
    quality_score: float # 0 - 100
    memory_usage_kb: float
    columns: List[ColumnMetadata]

class AnalysisSessionResponse(BaseModel):
    id: str
    user_id: Optional[str]
    title: str
    file_name: str
    file_type: str
    file_size_bytes: int
    row_count: int
    col_count: int
    quality_score: float
    is_ephemeral: bool
    created_at: datetime.datetime
    updated_at: datetime.datetime
    audit: Optional[DataQualityAudit] = None

    model_config = ConfigDict(from_attributes=True)

# ----------------- Cleaning Schemas -----------------
class CleaningAction(BaseModel):
    action_type: str  # "remove_duplicates", "drop_missing_rows", "impute_missing", "drop_columns", "rename_columns", "convert_types"
    params: Dict[str, Any] = {}

class CleaningPreviewRequest(BaseModel):
    session_id: str
    action: CleaningAction

class CleaningPreviewResponse(BaseModel):
    original_rows: int
    new_rows: int
    original_cols: int
    new_cols: int
    original_missing: int
    new_missing: int
    diff_summary: str
    preview_head: List[Dict[str, Any]]

class ApplyCleaningRequest(BaseModel):
    session_id: str
    actions: List[CleaningAction]

# ----------------- Stats & Chart Schemas -----------------
class NumericalStat(BaseModel):
    column: str
    count: int
    mean: Optional[float]
    median: Optional[float]
    mode: Optional[Union[float, int, str]]
    min: Optional[float]
    max: Optional[float]
    std: Optional[float]
    q25: Optional[float]
    q75: Optional[float]
    skewness: Optional[float]
    outliers_count: int

class CategoricalStat(BaseModel):
    column: str
    unique_count: int
    top_categories: List[Dict[str, Any]]

class SummaryStatsResponse(BaseModel):
    numerical: List[NumericalStat]
    categorical: List[CategoricalStat]
    correlations: Dict[str, Dict[str, float]]

class ChartDataRequest(BaseModel):
    session_id: str
    chart_type: str # "bar", "histogram", "line", "scatter", "pie", "correlation"
    x_column: str
    y_column: Optional[str] = None
    aggregation: Optional[str] = "sum" # "sum", "mean", "count"
    limit: Optional[int] = 50

# ----------------- AI Schemas -----------------
class AIInsightsResponse(BaseModel):
    session_id: str
    dataset_title: str
    summary: str
    key_findings: List[str]
    trends: List[str]
    correlations: List[Dict[str, Any]]
    potential_anomalies: List[str]
    recommendations: List[str]
    limitations: List[str]
    confidence_level: str
    generated_at: str

class AIChatRequest(BaseModel):
    session_id: str
    message: str

class AIChatResponse(BaseModel):
    reply: str
    suggested_followups: List[str] = []
    relevant_columns: List[str] = []
    generated_chart_spec: Optional[Dict[str, Any]] = None

# ----------------- Subscription & Payment Schemas -----------------
class PlanTier(BaseModel):
    id: str
    name: str
    price_inr: int
    billing: str
    features: List[str]
    max_uploads_per_month: int
    ai_insights_enabled: bool
    pdf_reports_enabled: bool
    max_file_size_mb: int

class CreateOrderRequest(BaseModel):
    plan_id: str # "student" or "pro"

class CreateOrderResponse(BaseModel):
    order_id: str
    amount_inr: int
    currency: str
    key_id: str
    plan_name: str

class VerifyPaymentRequest(BaseModel):
    order_id: str
    payment_id: str
    signature: str
    plan_id: str

class SubscriptionStatusResponse(BaseModel):
    current_plan: str
    is_active: bool
    expires_at: Optional[datetime.datetime]
    analyses_count: int
    max_allowed: int
    can_upload: bool

# ----------------- Admin Schemas -----------------
class AdminMetricsResponse(BaseModel):
    total_users: int
    active_users: int
    total_analyses: int
    subscription_counts: Dict[str, int]
    total_revenue_inr: float
    mrr_inr: float
    ai_calls_count: int
    recent_signups: List[Dict[str, Any]]
    recent_analyses: List[Dict[str, Any]]
