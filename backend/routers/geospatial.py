from fastapi import APIRouter, HTTPException
import httpx
import json
from typing import Dict, Any
from engines.geospatial import geocode_location, extract_pois, calculate_site_score
from engines.apify_client import trigger_google_maps_scrape
from engines.memory import add_analytical_memory

router = APIRouter(prefix="/api/geospatial", tags=["Sovereign Intelligence"])

@router.get("/sync-live-data")
async def sync_regional_data(location: str, category: str):
    """
    Triggers an Apify scrape to sync the latest real-world competitor data.
    Implements a strict credit-safe budget check.
    """
    query = f"{category} in {location}"
    result = trigger_google_maps_scrape(query, max_places=10)
    
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
        
    return result

OLLAMA_BASE_URL = "http://localhost:11434"
PRIMARY_MODEL = "llama3:latest"

@router.get("/site-assessment")
async def get_site_assessment(location: str, category: str, radius: int = 5000):
    """
    Agentic Orchestrator for Site Assessment.
    Performs Geocoding -> Spatial Query -> Demographic Scoring -> Neural Synthesis.
    """
    # 1. Perception & Action Plan: Geocoding
    coords = geocode_location(location)
    if not coords:
        raise HTTPException(status_code=404, detail=f"Location '{location}' could not be resolved.")

    # 2. Spatial Query: Competitor Extraction
    pois = extract_pois(coords["lat"], coords["lon"], category, radius)
    competitor_count = len(pois)

    # 3. Demographic Synthesis (Mock/Injected context for now, can be linked to MSME data)
    # In a real scenario, this would look up population density for the lat/lon polygon
    income_level = "HIGH" if "kochi" in location.lower() or "bangalore" in location.lower() else "MEDIUM"
    density = "HIGH" if radius < 3000 else "MEDIUM"
    
    score_data = calculate_site_score(income_level, competitor_count, density)

    # 4. Neural Synthesis: Executive Summary
    prompt = f"""
    You are a Lead Geospatial Data Scientist.
    Location: {location} ({coords['lat']}, {coords['lon']})
    Business Category: {category}
    Catchment Radius: {radius}m
    
    DATA EVIDENCE:
    - Competitor Count: {competitor_count}
    - Local Income Level: {income_level}
    - Population Density: {density}
    - Site Attractiveness Score: {score_data['score']}/100
    - Strategic Grade: {score_data['grade']}

    Task: Write a concise 2-sentence executive recommendation for a business expansion.
    Then list 2 "Pockets of Opportunity" based on the data.
    
    RETURN ONLY JSON:
    {{
      "executive_summary": "...",
      "pockets_of_opportunity": ["...", "..."]
    }}
    """
    
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(f"{OLLAMA_BASE_URL}/api/generate", json={
                "model": PRIMARY_MODEL,
                "prompt": prompt,
                "stream": False,
                "format": "json"
            })
            neural_analysis = json.loads(resp.json()["response"])
    except:
        neural_analysis = {
            "executive_summary": f"Site {location} shows {score_data['grade']} potential with a score of {score_data['score']}.",
            "pockets_of_opportunity": ["Low competitor saturation in immediate radius.", "Strong demographic alignment."]
        }

    # 5. Long-term Memory Integration
    report_fragment = f"SITE_ASSESSMENT: {location} | Category: {category} | Score: {score_data['score']} | Grade: {score_data['grade']}"
    await add_analytical_memory(report_fragment, source_type="geospatial_site_report")

    return {
        "location": location,
        "coordinates": coords,
        "category": category,
        "competition": {
            "count": competitor_count,
            "sample_pois": pois[:5] # Return first 5 for dashboard
        },
        "scoring": score_data,
        "analysis": neural_analysis
    }
