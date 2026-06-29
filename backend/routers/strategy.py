from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List
from engines.strategy import run_growth_correlation, detect_director_clusters, analyze_opportunity_gap

router = APIRouter(prefix="/api/strategy", tags=["Sovereign Intelligence"])

@router.get("/growth-correlation")
async def get_growth_correlation():
    """
    Returns the Linear Regression analysis of GSDP vs Corporate Activity.
    """
    return run_growth_correlation()

@router.get("/director-clusters")
async def get_director_clusters():
    """
    Returns the K-Means clustering analysis of high-influence director networks.
    """
    return detect_director_clusters()

@router.get("/simulator")
async def get_strategy_simulator(location: str, industry: str):
    """
    Agentic Simulator fusing Geospatial, Corporate, and ML models.
    """
    result = await analyze_opportunity_gap(location, industry)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result
