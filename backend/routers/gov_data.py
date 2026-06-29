from fastapi import APIRouter, HTTPException, Query
import httpx
import pandas as pd
import json
import asyncio
import os
from typing import List, Dict, Any, Optional

router = APIRouter()

# API Configuration
GOV_API_KEY = "579b464db66ec23bdd000001f3ce1f4861674f0c7c89e7f297421261"
BASE_URL = "https://api.data.gov.in/resource/8b68ae56-84cf-4728-a0a6-1be11028dea7"

def get_sector_from_nic(nic_code: str) -> str:
    """Maps NIC 2-digit codes to broad industry sectors."""
    try:
        code = int(str(nic_code)[:2])
        if 1 <= code <= 3: return "Agriculture"
        if 10 <= code <= 33: return "Manufacturing"
        if code in [35, 36, 37, 38]: return "Utilities"
        if 41 <= code <= 43: return "Construction"
        if 45 <= code <= 47: return "Trade"
        if 49 <= code <= 53: return "Logistics"
        if 55 <= code <= 56: return "Hospitality"
        if 58 <= code <= 63: return "Digital & IT"
        if 64 <= code <= 66: return "Financials"
        if 68 <= code <= 82: return "Business Svcs"
        if 85 <= code <= 88: return "Education/Health"
        return "Other Services"
    except: return "General SME"

async def generate_msme_ai_insight(df: pd.DataFrame, state: str) -> str:
    if df.empty: return "Insufficient data for neural brief."
    
    latest_date = df['reg_date_str'].iloc[0] if 'reg_date_str' in df.columns else "N/A"
    top_district = df['district'].mode().iloc[0] if not df['district'].empty else "N/A"
    dominant_sector = df['sector'].mode().iloc[0] if 'sector' in df.columns else "General SME"
    
    prompt = f"Economic Analyst Brief: {state or 'India'}. Latest Reg: {latest_date}. Cluster: {top_district}. Sector: {dominant_sector}. Provide 2 professional sentences on momentum."
    
    from engines.analytics import ollama_lock, OLLAMA_BASE_URL, OLLAMA_MODEL
    async with ollama_lock:
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.post(f"{OLLAMA_BASE_URL}/api/generate", json={
                    "model": OLLAMA_MODEL, "prompt": prompt, "stream": False,
                    "options": {"num_predict": 100, "temperature": 0.2}
                })
                return response.json().get('response', 'Sectoral momentum steady. High density in industrial corridors.').strip()
        except: return f"The {state or 'national'} ecosystem shows robust momentum in {top_district}."

def transform_msme_data(records: list, is_single_state: bool = False, state_name: str = "India") -> dict:
    """Standardized transformation with lowercase normalization and detailed mapping."""
    if not records: return {"kpis": {}, "distribution": [], "activity_feed": []}
    
    # --- 1. Normalize Keys to Lowercase ---
    # The API is inconsistent (EnterpriseName vs enterprisename)
    normalized_records = []
    for r in records:
        normalized_records.append({k.lower().strip(): v for k, v in r.items()})
    
    df = pd.DataFrame(normalized_records)
    
    # --- 2. Field Extraction & NIC Parsing ---
    def parse_activity_info(val):
        try:
            data = json.loads(str(val))
            if data:
                desc = data[0].get("Description", "N/A")
                nic = data[0].get("NIC5DigitId", "00")
                return desc, nic
            return "N/A", "00"
        except: return "N/A", "00"

    # Map core columns from normalized keys
    df['name'] = df.get('enterprisename', 'N/A')
    df['district'] = df.get('district', 'N/A')
    df['state'] = df.get('state', 'N/A')
    df['pincode'] = df.get('pincode', 'N/A')
    df['uam'] = df.get('uamno', 'N/A')
    df['address'] = df.get('communicationaddress', 'N/A')
    df['reg_date_str'] = df.get('registrationdate', 'N/A')
    
    # Parse nested activities
    activities_col = df.get('activities', '[]')
    df[['main_activity', 'nic_code']] = activities_col.apply(lambda x: pd.Series(parse_activity_info(x)))
    df['sector'] = df['nic_code'].apply(get_sector_from_nic)

    # --- 3. Sorting & Timeline ---
    df['reg_date_obj'] = pd.to_datetime(df['reg_date_str'], dayfirst=True, errors='coerce')
    df = df.sort_values(by='reg_date_obj', ascending=False) # Newest first

    timeline = df.dropna(subset=['reg_date_obj']).groupby(pd.Grouper(key='reg_date_obj', freq='ME')).size().reset_index(name='count')
    timeline_data = [{"date": r['reg_date_obj'].strftime('%Y-%m'), "count": int(r['count'])} for _, r in timeline.sort_values(by='reg_date_obj').iterrows()]

    # --- 4. Distribution Hub ---
    sector_mix = df.groupby("sector").size().reset_index(name="count").sort_values(by="count", ascending=False)
    sector_data = [{"name": r["sector"], "value": int(r["count"])} for _, r in sector_mix.iterrows()]

    if is_single_state:
        dist_counts = df.groupby("district").size().reset_index(name="count")
        dist_data = dist_counts.sort_values(by="count", ascending=False).head(10).to_dict("records")
        dist_data = [{"name": r["district"], "count": r["count"]} for r in dist_data]
    else:
        state_counts = df.groupby("state").size().reset_index(name="count")
        dist_data = state_counts.sort_values(by="count", ascending=False).head(10).to_dict("records")
        dist_data = [{"name": r["state"], "count": r["count"]} for r in dist_data]

    # --- 5. Final Payload Construction ---
    activity_feed = df[['name', 'main_activity', 'sector', 'state', 'district', 'pincode', 'reg_date_str', 'address', 'nic_code', 'uam']].to_dict('records')

    kpis = {
        "total_fetched": len(df),
        "dominant_sector": str(sector_mix.iloc[0]["sector"]) if not sector_mix.empty else "N/A",
        "top_region": str(df["district"].mode().iloc[0]) if not df.empty else "N/A"
    }

    return {
        "kpis": kpis,
        "distribution": dist_data,
        "timeline": timeline_data,
        "sector_mix": sector_data,
        "activity_feed": activity_feed,
        "available_districts": df["district"].unique().tolist() if not df.empty else []
    }

@router.get("/api/gov/msme-latest")
async def get_msme_latest(
    state: Optional[str] = None,
    district: Optional[str] = None,
    limit: int = 100,
    offset: int = 0
):
    params = {"api-key": GOV_API_KEY, "format": "json", "limit": limit, "offset": offset}
    if state: params["filters[State]"] = state.upper()
    if district: params["filters[District]"] = district.upper()
    headers = {"User-Agent": "Mozilla/5.0"}
    
    for attempt in range(3):
        try:
            async with httpx.AsyncClient(timeout=15.0, headers=headers) as client:
                response = await client.get(BASE_URL, params=params)
                if response.status_code == 200:
                    res_json = response.json()
                    records = res_json.get("records", [])
                    if records:
                        data = transform_msme_data(records, is_single_state=bool(state), state_name=state)
                        data["source"] = "LIVE_SYNC"
                        data["total_available"] = int(res_json.get("total", 0))
                        data["kpis"]["ai_recency_brief"] = await generate_msme_ai_insight(pd.DataFrame(data["activity_feed"]), state)
                        return data
                    return {"status": "empty", "message": "Zero records found."}
                if response.status_code >= 500: await asyncio.sleep(2 ** attempt)
                else: response.raise_for_status()
        except: await asyncio.sleep(2 ** attempt)

    raise HTTPException(status_code=503, detail="Government Data Portal unresponsive.")