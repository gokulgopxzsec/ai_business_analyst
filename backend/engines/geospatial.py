import requests
import json
import logging
import time
from typing import Dict, Any, List

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
OVERPASS_URL = "http://overpass-api.de/api/interpreter"

# Cache for spatial queries to save bandwidth (Simple memory cache for now)
_spatial_cache = {}

def geocode_location(location_name: str) -> Dict[str, float]:
    """Resolves a string location to lat/lon coordinates."""
    headers = {"User-Agent": "Sovereign-BI-Terminal/1.0"}
    params = {"q": location_name, "format": "json", "limit": 1}
    
    try:
        resp = requests.get(NOMINATIM_URL, params=params, headers=headers, timeout=10)
        if resp.status_code == 200 and resp.json():
            data = resp.json()[0]
            return {"lat": float(data["lat"]), "lon": float(data["lon"])}
    except Exception as e:
        logger.error(f"Geocoding Error for {location_name}: {e}")
    return {}

def extract_pois(lat: float, lon: float, category: str, radius_meters: int = 5000) -> List[Dict[str, Any]]:
    """Extracts Points of Interest (competitors) via Overpass API."""
    # Map category to OSM tags
    tag_map = {
        "pharmacy": '["amenity"="pharmacy"]',
        "grocery": '["shop"~"supermarket|convenience"]',
        "restaurant": '["amenity"="restaurant"]',
        "bank": '["amenity"="bank"]',
        "clinic": '["amenity"="clinic"]',
        "hospital": '["amenity"="hospital"]'
    }
    
    tag_query = tag_map.get(category.lower(), f'["amenity"="{category}"]')
    
    query = f"""
    [out:json][timeout:25];
    (
      node{tag_query}(around:{radius_meters},{lat},{lon});
      way{tag_query}(around:{radius_meters},{lat},{lon});
      relation{tag_query}(around:{radius_meters},{lat},{lon});
    );
    out body;
    >;
    out skel qt;
    """
    
    cache_key = f"{lat}_{lon}_{category}_{radius_meters}"
    if cache_key in _spatial_cache:
        return _spatial_cache[cache_key]

    try:
        resp = requests.post(OVERPASS_URL, data={"data": query}, timeout=30)
        if resp.status_code == 200:
            elements = resp.json().get("elements", [])
            results = []
            for el in elements:
                if "tags" in el:
                    results.append({
                        "name": el["tags"].get("name", "Unnamed"),
                        "type": el["type"],
                        "lat": el.get("lat") or el.get("center", {}).get("lat"),
                        "lon": el.get("lon") or el.get("center", {}).get("lon")
                    })
            _spatial_cache[cache_key] = results
            return results
    except Exception as e:
        logger.error(f"Overpass API Error: {e}")
    
    return []

def calculate_site_score(income_level: str, competitor_count: int, population_density: str) -> Dict[str, Any]:
    """
    Executes the Sovereign Scoring Algorithm:
    SiteScore = (Weight_income * Density) - (Weight_comp * CompetitionCount)
    """
    # Weights
    W_INCOME = 0.4
    W_DENSITY = 0.4
    W_COMP = 0.2
    
    # Normalization (0-100 scales)
    income_val = {"HIGH": 100, "MEDIUM": 60, "LOW": 30}.get(income_level.upper(), 50)
    density_val = {"HIGH": 100, "MEDIUM": 70, "LOW": 40}.get(population_density.upper(), 50)
    
    # Competition penalty (diminishing returns)
    comp_penalty = min(100, competitor_count * 10)
    
    raw_score = (W_INCOME * income_val) + (W_DENSITY * density_val) - (W_COMP * comp_penalty)
    final_score = max(0, min(100, int(raw_score)))
    
    return {
        "score": final_score,
        "metrics": {
            "income_score": income_val,
            "density_score": density_val,
            "competition_penalty": comp_penalty,
            "competitor_count": competitor_count
        },
        "grade": "PRIME" if final_score > 75 else ("VIABLE" if final_score > 50 else "RISKY")
    }
