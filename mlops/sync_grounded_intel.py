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

# This search result was fetched via the Grounding Tool for today
RELIANCE_INTEL_2026 = """
Consolidated Revenue: ₹11,75,919 crore ($124.0 billion)
Consolidated Net Profit: ₹95,754 crore ($10.1 billion)
Consolidated EBITDA: ₹2,07,911 crore ($21.9 billion)
Current Stock Price (NSE): ₹1,330 - ₹1,350
Growth Milestones: First Indian company to cross $120B revenue and $10B net profit.
"""

async def run_manual_sync(ticker: str, intel_data: str):
    """
    Manually syncs a specific stock's grounded intelligence to the RAG brain.
    """
    print(f"🛰️ DEPLOYING GROUNDED INTEL SYNC for {ticker}...")
    
    # 1. Synthesize Deep Dive
    deep_intel = await get_enterprise_deep_dive(ticker, search_result=intel_data)
    
    # 2. Index into RAG Memory
    print(f"🧠 Indexing into Neural Memory...")
    await store_insight(deep_intel, tag="grounded_fundamental_analysis")
    
    print(f"✨ SUCCESS: Real-world 2026 data for {ticker} is now in your AI's permanent brain.")
    print("-" * 50)
    print(deep_intel)

if __name__ == "__main__":
    # We are syncing Reliance for today's deep analysis
    asyncio.run(run_manual_sync("RELIANCE.NS", RELIANCE_INTEL_2026))