import yfinance as yf
import pandas as pd
import numpy as np
import requests
import json
import os
import time
import random
from cachetools import TTLCache, cached
import logging
from pathlib import Path
from engines.market_data import COMMAND_CENTER_TICKERS
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Cache for 10 mins to reduce load
screener_cache = TTLCache(maxsize=5, ttl=600)

SNAPSHOT_FILE = Path("state/market_snapshot.json")

# Industry Mapping for 60+ stocks
INDUSTRY_MAP = {
    "RELIANCE": "Energy/Conglomerate",
    "TCS": "IT Services",
    "HDFCBANK": "Banking",
    "INFY": "IT Services",
    "ICICIBANK": "Banking",
    "SBIN": "Banking",
    "BHARTIARTL": "Telecom",
    "ITC": "FMCG",
    "LT": "Engineering",
    "AXISBANK": "Banking",
    "KOTAKBANK": "Banking",
    "HINDUNILVR": "FMCG",
    "ASIANPAINT": "Consumer Goods",
    "TITAN": "Consumer Goods",
    "MARUTI": "Automobile",
    "BAJFINANCE": "NBFC",
    "SUNPHARMA": "Pharmaceuticals",
    "ADANIENT": "Infrastructure",
    "ULTRACEMCO": "Materials",
    "JSWSTEEL": "Materials",
    "M&M": "Automobile",
    "TATASTEEL": "Materials",
    "NTPC": "Energy",
    "POWERGRID": "Energy",
    "HCLTECH": "IT Services",
    "ONGC": "Energy",
    "COALINDIA": "Energy",
    "ADANIPORTS": "Infrastructure",
    "GRASIM": "Materials",
    "BAJAJ-AUTO": "Automobile",
    "WIPRO": "IT Services",
    "NESTLEIND": "FMCG",
    "TECHM": "IT Services",
    "HINDALCO": "Materials",
    "LTIM": "IT Services",
    "BRITANNIA": "FMCG",
    "SBILIFE": "Insurance",
    "BPCL": "Energy",
    "DRREDDY": "Pharmaceuticals",
    "TATACONSUM": "FMCG",
    "EICHERMOT": "Automobile",
    "BAJAJFINSV": "NBFC",
    "INDUSINDBK": "Banking",
    "CIPLA": "Pharmaceuticals",
    "DIVISLAB": "Pharmaceuticals",
    "APOLLOHOSP": "Healthcare",
    "HEROMOTOCO": "Automobile",
    "UPL": "Chemicals",
    "ZOMATO": "Tech/Consumer",
    "HAL": "Aerospace/Defense",
    "TATAMOTORS": "Automobile",
    "BEL": "Electronics/Defense",
    "TRENT": "Retail",
    "VBL": "FMCG",
    "DIXON": "Electronics",
    "MAHINDCIE": "Automobile",
    "IRFC": "Finance",
    "RVNL": "Infrastructure",
    "MAZDOCK": "Defense"
}

def load_snapshot() -> list[dict]:
    if not SNAPSHOT_FILE.exists():
        return []
    try:
        with open(SNAPSHOT_FILE, "r") as f:
            return json.load(f)
    except Exception as e:
        logger.error(f"Failed to load snapshot: {e}")
        return []

def chunk_list(lst, n):
    for i in range(0, len(lst), n):
        yield lst[i:i + n]

@cached(screener_cache)
def get_top_stocks() -> list[dict]:
    """
    Attempts LIVE BATCH SYNC with high-reliability bridge.
    """
    all_tickers = COMMAND_CENTER_TICKERS
    random.shuffle(all_tickers)
    
    ns_tickers = [f"{t}.NS" for t in all_tickers]
    chunks = list(chunk_list(ns_tickers, 5)) # Aggressively small chunks
    
    logger.info(f"🛡️ INITIATING HARDENED BRIDGE: {len(ns_tickers)} assets in {len(chunks)} slow batches...")
    
    # Setup high-reliability session
    session = requests.Session()
    retry_strategy = Retry(
        total=3,
        backoff_factor=1,
        status_forcelist=[429, 500, 502, 503, 504],
    )
    adapter = HTTPAdapter(max_retries=retry_strategy, pool_connections=20, pool_maxsize=20)
    session.mount("https://", adapter)
    session.mount("http://", adapter)
    
    user_agents = [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
    ]
    session.headers.update({'User-Agent': random.choice(user_agents)})

    all_results = []
    
    for i, chunk in enumerate(chunks):
        try:
            logger.info(f"📦 Batch {i+1}/{len(chunks)}: {chunk}")
            
            # Use single-threaded download to appear more 'human'
            data = yf.download(
                chunk, 
                period="1mo", # Reduce data payload
                interval="1d", 
                group_by="ticker", 
                threads=False, # DISABLING THREADS TO REDUCE CONCURRENCY FLAGS
                progress=False,
                timeout=30,
                session=session
            )
            
            if data.empty:
                logger.warning(f"⚠️ Batch {i+1} returned zero results.")
                continue

            for ticker_raw in chunk:
                try:
                    ticker = ticker_raw.replace(".NS", "")
                    
                    if len(chunk) > 1:
                        if ticker_raw not in data.columns.levels[0]: continue
                        df = data[ticker_raw].dropna()
                    else:
                        df = data.dropna()
                        
                    if df.empty or len(df) < 5: continue

                    close = df['Close']
                    current_price = float(close.iloc[-1])
                    start_price = float(close.iloc[0])
                    growth_1y = ((current_price - start_price) / start_price) * 100
                    
                    sma_50 = close.rolling(window=50).mean().iloc[-1] if len(close) >= 50 else close.mean()
                    sma_200 = close.rolling(window=200).mean().iloc[-1] if len(close) >= 200 else close.mean()
                    
                    delta = close.diff()
                    gain = delta.where(delta > 0, 0).rolling(window=14).mean().iloc[-1]
                    loss = -delta.where(delta < 0, 0).rolling(window=14).mean().iloc[-1]
                    rsi = 100 - (100 / (1 + gain/loss)) if loss > 0 else 50
                    
                    signal = "Neutral"
                    if rsi > 70: signal = "Overbought"
                    elif rsi < 30: signal = "Oversold"
                    elif sma_50 > sma_200: signal = "Uptrend"
                    elif sma_50 < sma_200: signal = "Downtrend"

                    vol = float(close.pct_change().std() * np.sqrt(252) * 100) if len(close) > 1 else 0

                    all_results.append({
                        "ticker": ticker,
                        "industry": INDUSTRY_MAP.get(ticker, "Miscellaneous"),
                        "price": round(current_price, 2),
                        "growth_1y": round(growth_1y, 2),
                        "rsi": round(rsi, 2),
                        "sma_50": round(sma_50, 2),
                        "sma_200": round(sma_200, 2),
                        "volatility": round(vol, 2),
                        "signal": signal,
                        "volume_24h": int(df['Volume'].iloc[-1]) if 'Volume' in df else 0
                    })
                except: continue
            
            # Strategic cooldown
            time.sleep(random.uniform(2, 5))
                
        except Exception as e:
            logger.warning(f"⚠️ Batch {i+1} Sync Error: {e}")
            continue

    if all_results:
        # Merge logic to avoid total data loss
        existing = load_snapshot()
        existing_map = {item['ticker']: item for item in existing}
        for item in all_results:
            existing_map[item['ticker']] = item
        
        merged = list(existing_map.values())
        merged.sort(key=lambda x: x['growth_1y'], reverse=True)
        
        try:
            with open(SNAPSHOT_FILE, "w") as f:
                json.dump(merged, f)
        except Exception as e:
            logger.error(f"Failed to save snapshot: {e}")
            
        return merged
            
    return load_snapshot()
