from fastapi import APIRouter
from models.schemas import AnalyticsResponse
from state.session import get_session
from engines.analytics import compute_kpis

router = APIRouter()

@router.get("/api/analytics", response_model=AnalyticsResponse)
async def get_analytics(session_id: str):
    df = get_session(session_id)
    kpis = await compute_kpis(df)
    
    return AnalyticsResponse(
        kpis=kpis,
        chart_data=kpis['revenue_by_period']
    )