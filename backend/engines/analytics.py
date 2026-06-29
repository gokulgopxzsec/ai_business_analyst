import pandas as pd
from typing import Any
from fastapi import HTTPException
import asyncio
import json
import httpx
import os
import numpy as np
from engines.anomaly import detect_anomalies
from engines.forecast import compute_advanced_forecasts
from sklearn.linear_model import LinearRegression

OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "llama3:latest")

# Global lock for VRAM safety
ollama_lock = asyncio.Lock()

REVENUE_ALIASES = ["revenue", "sales", "amount", "total", "gmv", "net_sales", "bill_subtotal", "saleprice", "listedprice"]
ORDER_ALIASES = ["orders", "transactions", "count", "units", "quantity", "order_id", "items_in_order", "transactionno", "sku"]
DATE_ALIASES = ["date", "order_date", "created_at", "timestamp", "week", "month", "order_placed_at", "scrapeddate"]
REGION_ALIASES = ["region", "area", "territory", "location", "state", "city", "subzone", "country", "brandname"]
PRODUCT_ALIASES = ["product", "sku", "item", "category", "product_name", "restaurant_name", "productname", "name"]

PRICE_ALIASES = ["price", "unit_price", "rate", "cost", "saleprice"]
QUANTITY_ALIASES = ["quantity", "qty", "units", "count"]

def _find_column_heuristic(df: pd.DataFrame, aliases: list[str]) -> str | None:
    df_cols = [str(c).lower() for c in df.columns]
    for alias in aliases:
        if alias in df_cols:
            return str(df.columns[df_cols.index(alias)])
    return None

async def analyze_schema_with_ai(df: pd.DataFrame) -> dict:
    sample_df = df.head(3).copy()
    for col in sample_df.columns:
        if pd.api.types.is_datetime64_any_dtype(sample_df[col]):
            sample_df[col] = sample_df[col].dt.strftime('%Y-%m-%d %H:%M:%S')
    sample_df = sample_df.where(pd.notnull(sample_df), None)
    schema_info = {
        "columns": list(df.columns),
        "types": {col: str(dtype) for col, dtype in df.dtypes.items()},
        "sample_data": sample_df.to_dict(orient="records")
    }
    prompt = f"Analyze this CSV metadata and map columns to: revenue, orders, date, region, product. Return JSON ONLY.\n{json.dumps(schema_info, indent=2)}"
    async with ollama_lock:
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(f"{OLLAMA_BASE_URL}/api/generate", json={
                    "model": OLLAMA_MODEL, "prompt": prompt, "format": "json", "stream": False,
                    "options": {"num_predict": 100, "num_ctx": 1024, "temperature": 0.0}
                })
                return json.loads(response.json().get('response', '{}'))
        except Exception: return {}

def _get_currency_config(country: str) -> tuple[str, str]:
    c_lower = country.lower()
    # Broadened matching for Indian regions
    if any(k in c_lower for k in ["india", "delhi", "ncr", "mumbai", "bangalore", "bengaluru", "chennai", "kolkata", "pune"]):
        return ("INR", "en-IN")

    mapping = {
        "united kingdom": ("GBP", "en-GB"),
        "uk": ("GBP", "en-GB"),
        "usa": ("USD", "en-US"),
        "united states": ("USD", "en-US"),
        "germany": ("EUR", "de-DE"),
        "france": ("EUR", "fr-FR"),
        "spain": ("EUR", "es-ES"),
        "italy": ("EUR", "it-IT"),
        "eire": ("EUR", "en-IE"),
        "belgium": ("EUR", "nl-BE"),
        "australia": ("AUD", "en-AU"),
        "canada": ("CAD", "en-CA"),
        "japan": ("JPY", "ja-JP"),
        "china": ("CNY", "zh-CN"),
    }
    return mapping.get(c_lower, ("USD", "en-US"))

async def compute_kpis(df: pd.DataFrame) -> dict[str, Any]:
    print(f"DEBUG: Processing CSV with columns: {list(df.columns)}")
    if df.empty: raise HTTPException(status_code=400, detail="Dataframe empty.")

    mapping = {
        "revenue": _find_column_heuristic(df, REVENUE_ALIASES),
        "orders": _find_column_heuristic(df, ORDER_ALIASES),
        "date": _find_column_heuristic(df, DATE_ALIASES),
        "region": _find_column_heuristic(df, REGION_ALIASES),
        "product": _find_column_heuristic(df, PRODUCT_ALIASES)
    }

    missing_keys = [k for k, v in mapping.items() if v is None]
    if missing_keys:
        ai_mapping = await analyze_schema_with_ai(df)
        for k in missing_keys:
            if ai_mapping.get(k) in df.columns: mapping[k] = ai_mapping[k]

    rev_col = mapping["revenue"]
    ord_col = mapping["orders"]
    date_col = mapping["date"]
    reg_col = mapping["region"]
    prod_col = mapping["product"]

    # Fallback for Amazon scraper data: if no 'orders' found, use 'product' as proxy for transactions
    if not ord_col and prod_col:
        print("DEBUG: No direct orders column. Using Product as proxy.")
        ord_col = prod_col

    if not rev_col:
        p_col = _find_column_heuristic(df, PRICE_ALIASES)
        q_col = _find_column_heuristic(df, QUANTITY_ALIASES)
        if p_col and q_col:
            df['calculated_revenue'] = pd.to_numeric(df[p_col], errors='coerce').fillna(0) * pd.to_numeric(df[q_col], errors='coerce').fillna(0)
            rev_col = 'calculated_revenue'
        elif p_col:
            print("DEBUG: Using price as revenue for product-list dataset.")
            rev_col = p_col
        else: raise HTTPException(status_code=422, detail="Missing Revenue/Price.")

    # Standardize Types
    df[date_col] = pd.to_datetime(df[date_col], errors="coerce")
    df[rev_col] = pd.to_numeric(df[rev_col], errors="coerce").fillna(0)
    qty_col = _find_column_heuristic(df, QUANTITY_ALIASES) or ord_col
    df[qty_col] = pd.to_numeric(df[qty_col], errors="coerce").fillna(0)

    # 1. Monetary Metrics
    total_revenue = float(df[rev_col].sum())
    total_orders = int(df[ord_col].nunique()) if df[ord_col].dtype == 'object' else int(df[ord_col].count())
    aov = total_revenue / total_orders if total_orders > 0 else 0.0

    region_sales = df.groupby(reg_col)[rev_col].sum().sort_values(ascending=False)
    top_region = str(region_sales.idxmax()) if not region_sales.empty else "N/A"
    worst_region = str(region_sales.idxmin()) if not region_sales.empty else "N/A"

    product_sales = df.groupby(prod_col)[rev_col].sum().sort_values(ascending=False)
    top_product = str(product_sales.idxmax()) if not product_sales.empty else "N/A"
    worst_product = str(product_sales.idxmin()) if not product_sales.empty else "N/A"

    # 2. Operational Metrics
    total_quantity = int(df[qty_col].sum())
    df = df.dropna(subset=[date_col]).sort_values(by=date_col)

    # Calculate days safely
    days = 1
    if not df.empty:
        delta = df[date_col].max() - df[date_col].min()
        days = delta.days or 1

    order_velocity = total_orders / days

    mid = len(df) // 2
    rev_p1 = df.iloc[:mid][rev_col].sum()
    rev_p2 = df.iloc[mid:][rev_col].sum()
    growth = ((rev_p2 - rev_p1) / rev_p1 * 100) if rev_p1 > 0 else 0.0

    # 3. Diagnostic Metrics
    std_dev = float(df[rev_col].std())

    # Forecast
    try:
        ts = df.resample('ME', on=date_col)[rev_col].sum().reset_index()
        if len(ts) > 1:
            X = np.arange(len(ts)).reshape(-1, 1)
            y = ts[rev_col].values
            model = LinearRegression().fit(X, y)
            forecast = float(model.predict([[len(ts)]])[0])
        else: forecast = 0.0
    except: forecast = 0.0

    # 4. Chart Collections
    # Dynamically determine frequency based on data range
    if not df.empty:
        days_span = (df[date_col].max() - df[date_col].min()).days
        if days_span <= 1: freq = 'h' # Hourly for single day scraper data
        elif days_span <= 7: freq = 'D' # Daily for a week
        elif days_span <= 60: freq = 'W' # Weekly for 2 months
        else: freq = 'ME' # Monthly for long term
    else: freq = 'ME'

    rev_by_period = df.resample(freq, on=date_col)[rev_col].sum().reset_index()
    rev_by_period = rev_by_period.rename(columns={rev_col: 'revenue'})
    
    if freq == 'h':
        rev_by_period['period'] = rev_by_period[date_col].dt.strftime('%H:00')
    else:
        rev_by_period['period'] = rev_by_period[date_col].dt.strftime('%Y-%m-%d')

    # Run Anomaly Detection
    try: anomalies = detect_anomalies(df, rev_col, qty_col)
    except: anomalies = []

    # Get Currency Configuration
    primary_country = "United States"
    try:
        if not df[reg_col].empty:
            primary_country = df[reg_col].mode().iloc[0]
    except: pass

    curr_code, locale = _get_currency_config(str(primary_country))

    kpi_payload = {
        "total_revenue": total_revenue, "average_order_value": aov,
        "top_region": top_region, "worst_region": worst_region,
        "top_product": top_product, "worst_product": worst_product,
        "total_orders": total_orders, "total_quantity": total_quantity,
        "order_velocity": order_velocity, "revenue_growth_rate": growth,
        "std_dev_price": std_dev, "next_month_forecast": forecast,
        "period_start": df[date_col].min().strftime('%Y-%m-%d') if not df.empty else "N/A",
        "period_end": df[date_col].max().strftime('%Y-%m-%d') if not df.empty else "N/A",
        "currency_code": curr_code, "locale": locale,
        "revenue_by_period": rev_by_period[['period', 'revenue']].to_dict('records'),
        "revenue_by_region": region_sales.reset_index().rename(columns={rev_col: 'revenue'}).head(10).to_dict('records'),
        "top_products_list": product_sales.reset_index().rename(columns={rev_col: 'revenue'}).head(5).to_dict('records'),
        "worst_products_list": product_sales.reset_index().rename(columns={rev_col: 'revenue'}).tail(5).to_dict('records'),
        "anomalies": anomalies
    }

    # ADVANCED HUB INTEGRATION
    try:
        kpi_payload["forecast_hub"] = compute_advanced_forecasts(df, kpi_payload)
        pareto_df = product_sales.to_frame(name='revenue')
        pareto_df['cum_perc'] = 100 * pareto_df['revenue'].cumsum() / pareto_df['revenue'].sum()
        eighty_count = len(pareto_df[pareto_df['cum_perc'] <= 80])
        kpi_payload["explorer_results"] = {
            "pareto": {"top_count": eighty_count, "total_count": len(pareto_df)}
        }
    except Exception as e: print(f"DEBUG Error in Hubs: {e}")

    return kpi_payload