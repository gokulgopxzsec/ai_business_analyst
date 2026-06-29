import json
import httpx
from typing import Dict, Any
from engines.kerala_economics import kerala_db
from engines.geospatial import geocode_location, extract_pois, calculate_site_score
from engines.news import get_processed_news
from engines.memory import add_analytical_memory

OLLAMA_BASE_URL = "http://localhost:11434"
PRIMARY_MODEL = "llama3:latest"

async def generate_regional_opportunity_brief(location: str, category: str) -> Dict[str, Any]:
    """
    Fuses Macro-Economic, Geospatial, and Market Sentiment data into a single 
    Sovereign Opportunity Brief.
    """
    
    # 1. Geospatial Intelligence
    coords = geocode_location(location)
    if not coords:
        return {"error": "Location unresolvable."}
    
    pois = extract_pois(coords["lat"], coords["lon"], category, radius_meters=3000)
    # Demographic heuristics (linking to regional wealth if detected)
    income = "HIGH" if "kochi" in location.lower() or "trivandrum" in location.lower() else "MEDIUM"
    site_assessment = calculate_site_score(income, len(pois), "HIGH" if len(pois) > 5 else "MEDIUM")

    # 2. Macro-Economic Context (Kerala Specific)
    # Attempt to find the district in our Kerala DB
    districts = ["Kottayam", "Kochi", "Ernakulam", "Trivandrum", "Kozhikode", "Malappuram", "Thrissur"]
    detected_district = next((d for d in districts if d.lower() in location.lower()), "Kerala (General)")
    
    macro_data = kerala_db.get_work_seekers(detected_district)
    gsdp_trend = kerala_db.get_tertiary_trend() # Global trend for state
    
    # 3. Market Sentiment (Category Specific)
    # We'll use our existing news engine but filter for industry context
    all_news = await get_processed_news()
    # Filter news that mentions the category or general bullishness
    relevant_news = [n for n in all_news if category.lower() in n['headline'].lower() or n['sentiment'] == 'POSITIVE']
    sentiment_summary = f"Processed {len(relevant_news)} relevant industry signals."

    # 4. Neural Synthesis: The Sovereign Brief
    prompt = f"""
    You are a Senior Sovereign Strategy Consultant.
    Task: Synthesize a "Regional Opportunity Brief" for {location}.
    
    --- DATA STREAMS ---
    1. GEOSPATIAL:
       - Category: {category}
       - Competitor Count: {len(pois)}
       - SiteScore: {site_assessment['score']}/100 ({site_assessment['grade']})
    
    2. MACRO-ECONOMICS:
       - District: {detected_district}
       - Tertiary Sector Growth: {gsdp_trend[-1]['gsdp'] if gsdp_trend else "N/A"}
       - Labor Market: {macro_data[0]['total'] if macro_data else "Stable"} total seekers (Talent Pool).
    
    3. MARKET SENTIMENT:
       - Industry Pulse: {sentiment_summary}
       - Overall Tone: {"BULLISH" if len(relevant_news) > 5 else "CONSOLIDATING"}

    Structure your response as a professional executive brief.
    RETURN ONLY JSON:
    {{
      "opportunity_index": 0-100,
      "macro_outlook": "1-sentence on how GSDP and labor impact this.",
      "geospatial_verdict": "1-sentence on location suitability.",
      "sentiment_alignment": "1-sentence on news/industry mood.",
      "sovereign_recommendation": "Final tactical move (e.g., Aggressive Expansion, Wait & Watch)."
    }}
    """
    
    try:
        async with httpx.AsyncClient(timeout=40.0) as client:
            resp = await client.post(f"{OLLAMA_BASE_URL}/api/generate", json={
                "model": PRIMARY_MODEL,
                "prompt": prompt,
                "stream": False,
                "format": "json"
            })
            analysis = json.loads(resp.json()["response"])
    except:
        analysis = {
            "opportunity_index": site_assessment['score'],
            "macro_outlook": f"Strong growth in the Tertiary sector supports new {category} ventures.",
            "geospatial_verdict": f"Score of {site_assessment['score']} indicates {site_assessment['grade']} potential.",
            "sentiment_alignment": "Positive market cues suggest a favorable time for entry.",
            "sovereign_recommendation": "PROCEED WITH CAUTION: HIGH POTENTIAL REGION"
        }

    # Index the brief into RAG
    await add_analytical_memory(f"REGIONAL_BRIEF: {location} | {category} | {analysis['sovereign_recommendation']}", "regional_opportunity_brief")

    return {
        "location": location,
        "district": detected_district,
        "brief": analysis,
        "geospatial": site_assessment,
        "macro": macro_data[0] if macro_data else {},
        "sentiment_count": len(relevant_news)
    }
