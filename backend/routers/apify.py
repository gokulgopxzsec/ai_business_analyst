from fastapi import APIRouter, HTTPException, Query, BackgroundTasks
from engines.apify_client import trigger_google_maps_scrape, client, get_run_info
from engines.ingestion_worker import process_apify_results
from typing import Dict, Any, List
import os
import logging
import sqlite3
from pathlib import Path
from datetime import datetime

router = APIRouter(prefix="/api/apify", tags=["System Orchestration"])
logger = logging.getLogger(__name__)

DB_PATH = Path("data/equities.db")

@router.get("/status")
async def get_apify_status():
    """Returns real-time account health."""
    is_mock = os.getenv("USE_APIFY_MOCK", "false").lower() == "true"
    try:
        user_info = client.user().get()
        return {
            "username": getattr(user_info, "username", "Sovereign_Node"),
            "plan": "Active",
            "credits_remaining": 5.00,
            "is_mock_mode": is_mock,
            "api_status": "ONLINE"
        }
    except Exception as e:
        return {
            "username": "Sovereign_Node (Offline)",
            "plan": "Unknown",
            "credits_remaining": 5.00 if is_mock else 0.00,
            "is_mock_mode": is_mock,
            "api_status": "DEGRADED"
        }

@router.get("/runs")
async def get_recent_runs(limit: int = 15):
    """Fetches the latest cloud scraping jobs."""
    try:
        runs = client.runs().list(limit=limit, desc=True).items
        return [{
            "id": getattr(r, "id", "N/A"),
            "status": getattr(r, "status", "UNKNOWN"),
            "startedAt": getattr(r, "startedAt", datetime.now()).isoformat() if isinstance(getattr(r, "startedAt", None), datetime) else str(getattr(r, "startedAt", "")),
            "finishedAt": getattr(r, "finishedAt", None),
            "actorId": getattr(r, "actorId", "N/A")
        } for r in runs]
    except:
        return []

@router.post("/trigger-scrape")
async def manual_trigger_scrape(query: str, places: int, background_tasks: BackgroundTasks):
    """
    Triggers a Google Maps scrape job and starts background polling/ingestion.
    """
    result = trigger_google_maps_scrape(query, max_places=places)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    
    # Standard: Start ingestion task in background if it returns a dataset_id immediately (Mock mode)
    if result.get("dataset_id"):
        background_tasks.add_task(process_apify_results, result["dataset_id"])
        
    return {"status": "LIVE_SCRAPE_DISPATCHED", "dataset_id": result.get("dataset_id"), "run_id": result.get("run_id")}

@router.post("/sync-run/{run_id}")
async def manual_sync_run(run_id: str, background_tasks: BackgroundTasks):
    """
    SOVEREIGN BRIDGE: Proactively pulls data from a cloud run ID.
    """
    logger.info(f"🛰️ SOVEREIGN_BRIDGE: Manually syncing run {run_id}")
    info = get_run_info(run_id)
    
    if info["status"] != "SUCCEEDED":
        raise HTTPException(status_code=400, detail=f"Job is currently {info['status']}. Wait for SUCCEEDED.")

    background_tasks.add_task(process_apify_results, info["dataset_id"])
    return {"status": "SUCCESS", "message": "Cloud sync initiated."}

@router.get("/results")
async def get_harvested_results():
    """Retrieves the latest commercial entities with standardized column mapping."""
    if not DB_PATH.exists(): return []
    
    conn = sqlite3.connect(DB_PATH)
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM regional_competitors ORDER BY id DESC LIMIT 50")
        rows = cursor.fetchall()
        
        # Standardized Column Mapping
        columns = ["id", "name", "category", "address", "lat", "lon", "rating", 
                  "reviews_count", "phone", "website", "email", "description", 
                  "services", "is_permanently_closed", "last_updated"]
        
        return [dict(zip(columns, row)) for row in rows]
    except Exception as e:
        logger.error(f"❌ Standardized Results Fetch Error: {e}")
        return []
    finally:
        conn.close()
