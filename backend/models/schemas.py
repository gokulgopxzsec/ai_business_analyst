from pydantic import BaseModel
from typing import Any, Optional

class UploadResponse(BaseModel):
    session_id: str
    rows: int
    columns: list[str]
    preview: list[dict[str, Any]]

class KPIData(BaseModel):
    # Monetary
    total_revenue: float
    average_order_value: float
    top_region: str
    worst_region: str
    top_product: str
    worst_product: str
    
    # Operational
    total_orders: int
    total_quantity: int
    order_velocity: float
    revenue_growth_rate: float
    
    # Diagnostic
    std_dev_price: float
    next_month_forecast: float
    period_start: str
    period_end: str
    currency_code: str = "USD"
    locale: str = "en-US"
    
    # Collections
    revenue_by_period: list[dict[str, Any]]
    revenue_by_region: list[dict[str, Any]]
    top_products_list: list[dict[str, Any]]
    worst_products_list: list[dict[str, Any]]
    anomalies: list[dict[str, Any]] = []
    
    # Advanced Phase 5 Additions
    forecast_hub: Optional[dict[str, Any]] = None
    explorer_results: Optional[dict[str, Any]] = None

class AnalyticsResponse(BaseModel):
    kpis: KPIData
    chart_data: list[dict[str, Any]]

class ChatRequest(BaseModel):
    session_id: str
    message: str

class ChatResponse(BaseModel):
    answer: str
    image_base64: Optional[str] = None