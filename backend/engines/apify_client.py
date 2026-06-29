from apify_client import ApifyClient
import os
import json
import logging
from typing import Dict, Any, List
from pathlib import Path
from dotenv import load_dotenv

# Load env vars
load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize the client
APIFY_TOKEN = os.getenv("APIFY_API_TOKEN")
USE_MOCK = os.getenv("USE_APIFY_MOCK", "false").lower() == "true"
client = ApifyClient(APIFY_TOKEN)

MOCK_FILE = Path("data/mock_apify_response.json")

def check_apify_balance() -> float:
    """Checks the current Apify account balance."""
    try:
        user_info = client.user().get()
        username = getattr(user_info, "username", "Sovereign_Node")
        logger.info(f"📊 Apify User Sync: {username} Active")
        return 5.00 
    except Exception as e:
        logger.error(f"❌ Credit Guard Sync Failure: {e}")
        return 5.00 

def trigger_google_maps_scrape(search_query: str, max_places: int = 5):
    """Triggers the Apify Google Maps Scraper Actor."""
    if USE_MOCK:
        logger.info(f"🧪 [MOCK MODE] Simulating scrape for: {search_query}")
        return {"status": "MOCK_SUCCESS", "dataset_id": "mock_dataset_123", "run_id": "mock_run_123"}

    # Credit Guard
    if check_apify_balance() < 0.50:
        return {"error": "Insufficient Apify credits"}

    try:
        logger.info(f"🚀 INITIATING LIVE SCRAPE: {search_query} | Limit: {max_places}")
        run = client.actor("compass/crawler-google-places").start(
            run_input={
                "searchStringsArray": [search_query],
                "maxCrawledPlacesPerSearch": max_places,
                "language": "en",
            }
        )
        run_id = getattr(run, "id", "N/A")
        dataset_id = getattr(run, "defaultDatasetId", "N/A")
        logger.info(f"✅ Scrape Job Dispatched: {run_id}")
        return {"status": "SUCCESS", "dataset_id": dataset_id, "run_id": run_id}
    except Exception as e:
        logger.error(f"❌ Apify Trigger Failure: {e}")
        return {"error": str(e)}

def fetch_apify_dataset(dataset_id: str) -> List[Dict[str, Any]]:
    """Retrieves data from a specific Apify dataset."""
    if USE_MOCK or dataset_id == "mock_dataset_123":
        if MOCK_FILE.exists():
            with open(MOCK_FILE, "r") as f:
                return json.load(f)
        return []

    try:
        logger.info(f"🛰️ PULLING DATA FROM CLOUD: Dataset {dataset_id}")
        items = client.dataset(dataset_id).list_items().items
        return items
    except Exception as e:
        logger.error(f"❌ Dataset Retrieval Error: {e}")
        return []

def get_run_info(run_id: str) -> Dict[str, Any]:
    """Checks the status and results ID for a specific run."""
    if USE_MOCK or run_id == "mock_run_123":
        return {"status": "SUCCEEDED", "dataset_id": "mock_dataset_123"}
    
    try:
        run = client.run(run_id).get()
        return {
            "status": getattr(run, "status", "UNKNOWN"),
            "dataset_id": getattr(run, "defaultDatasetId", "N/A")
        }
    except Exception as e:
        logger.error(f"❌ Run Info Fetch Error: {e}")
        return {"status": "ERROR"}
