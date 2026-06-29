from fastapi import APIRouter, Request, BackgroundTasks, HTTPException
import logging
import os
from engines.ingestion_worker import process_apify_results

router = APIRouter(prefix="/webhooks", tags=["System Hooks"])
logger = logging.getLogger(__name__)

# Secure token for webhook verification
WEBHOOK_SECRET = os.getenv("APIFY_WEBHOOK_SECRET", "SVRGN_SECRET_999")

@router.post("/apify-finished")
async def handle_apify_webhook(
    request: Request, 
    background_tasks: BackgroundTasks,
    token: str = None
):
    """
    WEBHOOK ENDPOINT: Receives notification from Apify when a scrape is complete.
    Uses BackgroundTasks to process data asynchronously without blocking the hook.
    """
    # 1. Security Verification
    if token != WEBHOOK_SECRET:
        logger.warning(f"🚫 UNAUTHORIZED WEBHOOK ATTEMPT: Token {token}")
        raise HTTPException(status_code=401, detail="Invalid webhook token")

    try:
        payload = await request.json()
        
        # Extract the dataset ID
        # Apify payload structure: resource.defaultDatasetId
        dataset_id = payload.get("resource", {}).get("defaultDatasetId")
        
        if not dataset_id:
            # Fallback for different event types
            dataset_id = payload.get("eventData", {}).get("datasetId")

        if dataset_id:
            logger.info(f"🔔 WEBHOOK_RECEIVED: Processing dataset {dataset_id}")
            # 2. Trigger Ingestion Worker in background
            background_tasks.add_task(process_apify_results, dataset_id)
            return {"status": "success", "message": "Ingestion worker scheduled"}
        
        return {"status": "ignored", "message": "No dataset resource found"}

    except Exception as e:
        logger.error(f"❌ Webhook Processing Error: {e}")
        raise HTTPException(status_code=500, detail="Internal webhook handler failure")
