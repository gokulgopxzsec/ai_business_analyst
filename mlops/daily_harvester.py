import asyncio
import sys
import os
from datetime import datetime
from pathlib import Path

# Fix path to import from backend
sys.path.append(str(Path(__file__).parent.parent / "backend"))

from engines.deep_dive import get_enterprise_deep_dive
from engines.memory import store_insight

TICKERS = [
    "RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "TATAMOTORS.NS", "INFY.NS", 
    "ZOMATO.NS", "HAL.NS", "SBIN.NS", "BHARTIARTL.NS", "ITC.NS"
]

async def daily_harvest():
    """
    Selects one stock from the list based on the day of the year.
    Fetches its deep financials and indexes them into the RAG memory.
    """
    print(f"🛰️ INITIALIZING DAILY DEEP-DIVE HARVESTER...")
    
    # Simple day-based selection
    day_of_year = datetime.now().timetuple().tm_yday
    target_ticker = TICKERS[day_of_year % len(TICKERS)]
    
    print(f"📍 TARGET FOR TODAY: {target_ticker}")
    
    # 1. Fetch Deep Data
    deep_intel = await get_enterprise_deep_dive(target_ticker)
    
    if "Failed" in deep_intel:
        print(f"❌ Harvest failed for {target_ticker}")
        return

    # 2. Index into RAG Memory
    print(f"🧠 Indexing into Neural Memory...")
    await store_insight(deep_intel, tag="deep_fundamental_dive")
    
    print(f"✨ SUCCESS: Deep intelligence for {target_ticker} is now in your AI's permanent brain.")
    print("-" * 50)
    print(deep_intel)

if __name__ == "__main__":
    asyncio.run(daily_harvest())