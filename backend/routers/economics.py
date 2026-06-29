from fastapi import APIRouter, Query
from typing import Optional, Dict, List, Any
from engines.kerala_economics import kerala_db

router = APIRouter(prefix="/api/economics", tags=["Economics"])

@router.get("/kerala")
async def get_kerala_economics(district: Optional[str] = Query(None)):
    """
    Returns tertiary sector trends and district-wise work seekers.
    """
    return {
        "tertiary_trend": kerala_db.get_tertiary_trend(),
        "work_seekers": kerala_db.get_work_seekers(district)
    }
