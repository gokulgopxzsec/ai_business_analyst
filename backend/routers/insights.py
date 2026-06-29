from fastapi import APIRouter, HTTPException
from typing import Dict, Any
from engines.deep_dive import generate_regional_opportunity_brief

router = APIRouter(prefix="/api/insights", tags=["Sovereign Intelligence"])

@router.get("/regional-brief")
async def get_regional_brief(location: str, category: str):
    """
    Returns a unified Sovereign Opportunity Brief fusing Macro-Economics, 
    Geospatial Analysis, and Market Sentiment.
    """
    result = await generate_regional_opportunity_brief(location, category)
    
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
        
    return result
