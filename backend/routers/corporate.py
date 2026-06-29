from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List
from engines.corporate import enrich_lead, get_all_companies, get_recent_incorporations, get_outreach_leads, get_digital_pitch

router = APIRouter(prefix="/api/corporate", tags=["Corporate Intelligence"])

@router.get("/outreach-leads")
async def fetch_outreach_leads():
    """Returns high-value leads for digital marketing and web development services."""
    return get_outreach_leads()

@router.get("/list")
async def fetch_corporate_list(limit: int = 50):
    """Returns a list of all verified companies in the ledger."""
    return get_all_companies(limit)

@router.get("/recent")
async def fetch_recent_incorporations(limit: int = 10):
    """Returns the most recently registered corporate entities."""
    return get_recent_incorporations(limit)

@router.get("/enrich")
async def get_corporate_enrichment(name: str):
    """
    Returns verified MCA-grade corporate data, director networks, 
    and compliance status for a given company name.
    """
    result = enrich_lead(name)
    
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    
    # Add tactical pitch
    result["digital_pitch"] = get_digital_pitch(result["profile"])
        
    return result
