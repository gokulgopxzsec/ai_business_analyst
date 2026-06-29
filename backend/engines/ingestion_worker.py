import sqlite3
import logging
import time
from typing import List, Dict, Any
from pathlib import Path
from engines.apify_client import fetch_apify_dataset

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

DB_PATH = Path("data/equities.db")

def initialize_competitor_table():
    """Ensures the competitor points table exists in the vault."""
    conn = sqlite3.connect(DB_PATH)
    try:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS regional_competitors (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                category TEXT,
                address TEXT,
                lat REAL,
                lon REAL,
                rating REAL,
                reviews_count INTEGER,
                phone TEXT,
                website TEXT,
                email TEXT,
                description TEXT,
                services TEXT,
                is_permanently_closed INTEGER DEFAULT 0,
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(name, lat, lon)
            )
        """)
        conn.commit()
    finally:
        conn.close()

def process_apify_results(dataset_id: str):
    """
    INGESTION WORKER: Fetches the dataset from Apify and stores it in the local vault.
    Includes HEARTBEAT logging for tracking asynchronous progress.
    """
    logger.info(f"👷 Ingestion Worker Initialized: Dataset {dataset_id}")
    
    start_time = time.time()
    
    # 1. Fetch Items from Cloud
    try:
        items = fetch_apify_dataset(dataset_id)
        if not items:
            logger.warning(f"⚠️ Dataset {dataset_id} is empty or inaccessible.")
            return
    except Exception as e:
        logger.error(f"❌ Failed to fetch dataset {dataset_id}: {e}")
        return

    logger.info(f"📦 Fetched {len(items)} items. Starting SQL ingestion...")

    # 2. Map and Clean with Heartbeat
    conn = sqlite3.connect(DB_PATH)
    try:
        cursor = conn.cursor()
        count = 0
        total = len(items)
        
        for item in items:
            name = item.get("title")
            category = item.get("categoryName")
            address = item.get("address")
            lat = item.get("location", {}).get("lat")
            lon = item.get("location", {}).get("lng")
            rating = item.get("totalScore", 0)
            reviews = item.get("reviewsCount", 0)
            phone = item.get("phone")
            website = item.get("website")
            email = item.get("email") or "PENDING"
            desc = item.get("description") or item.get("additionalInfo", {}).get("About", "N/A")
            services = ", ".join(item.get("categories", [])) if isinstance(item.get("categories"), list) else category
            closed = 1 if item.get("isPermanentlyClosed") else 0

            if not name or not lat: continue

            cursor.execute("""
                INSERT OR REPLACE INTO regional_competitors 
                (name, category, address, lat, lon, rating, reviews_count, phone, website, email, description, services, is_permanently_closed)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (name, category, address, lat, lon, rating, reviews, phone, website, email, str(desc), services, closed))
            
            count += 1
            # 💓 Heartbeat: Log every 10 items or every 5 seconds
            if count % 10 == 0:
                elapsed = time.time() - start_time
                logger.info(f"💓 INGESTION_HEARTBEAT: {count}/{total} entities synced. Elapsed: {elapsed:.1f}s")
        
        conn.commit()
        logger.info(f"✅ FINAL_SYNC_SUCCESS: {count} leads ingested in {time.time() - start_time:.1f}s.")
    except Exception as e:
        logger.error(f"❌ Ingestion Worker Error: {e}")
    finally:
        conn.close()

# Ensure table exists on load
initialize_competitor_table()
