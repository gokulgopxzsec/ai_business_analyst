import pandas as pd
import numpy as np
import json
import sqlite3
import os
import logging
import requests
import re
import asyncio
from datetime import datetime, timedelta
from pathlib import Path

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

DB_PATH = Path("data/equities.db")
SOVEREIGN_JSON = Path("state/sovereign_real_data.json")
os.makedirs("data", exist_ok=True)

def get_latest_google_price(ticker: str) -> float:
    """Resilient scraper for real-time prices via Google Finance."""
    try:
        google_ticker = ticker.upper().replace(".NS", "")
        if google_ticker == "NIFTY": url = "https://www.google.com/finance/quote/NIFTY_50:INDEXNSE"
        else: url = f"https://www.google.com/finance/quote/{google_ticker}:NSE"
        
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
        resp = requests.get(url, headers=headers, timeout=5)
        if resp.status_code == 200:
            match = re.search(r'data-last-price="([\d\.]+)"', resp.text)
            if match: return float(match.group(1))
            match = re.search(r'class="YMl-8e[^>]*>₹?([\d,]+\.\d+)<', resp.text)
            if match: return float(match.group(1).replace(",", ""))
    except: pass
    return 0.0

def get_nse_data(ticker: str, days=730) -> pd.DataFrame:
    """
    STRICT LIVE REGISTRY: Tries Vault -> Google Scrape.
    NO SIMULATIONS ALLOWED.
    """
    # 1. Check Vault first
    df = get_vault_data(ticker)
    if not df.empty:
        # If vault data is recent enough, return it
        last_date = pd.to_datetime(df['Date'].max())
        if (datetime.now() - last_date).days < 1:
            return df

    # 2. Get Real-time price to anchor or update
    price = get_latest_google_price(ticker)
    if price > 0:
        logger.info(f"📍 LIVE PRICE ANCHOR: {ticker} @ {price}")
        # If we have vault data, append the new price
        if not df.empty:
            today = pd.Timestamp.now().normalize()
            df.loc[df.index.max() + 1] = [today, price, price, price, price, 0, ticker]
            df = df.drop_duplicates(subset=['Date'])
            save_to_vault(ticker, df)
            return df
        
        # If no vault data, we can't "simulate" history anymore as per strict mandate.
        # We must return whatever real history we can find in the sovereign vault.
        if SOVEREIGN_JSON.exists():
            with open(SOVEREIGN_JSON, 'r') as f:
                db = json.load(f)
                if ticker in db:
                    hist = pd.DataFrame(db[ticker]['history'])
                    hist['Date'] = pd.to_datetime(hist['Date'])
                    hist['ticker'] = ticker
                    # Append live price
                    today = pd.Timestamp.now().normalize()
                    hist.loc[len(hist)] = [today, price, ticker] # Note: history structure might differ
                    save_to_vault(ticker, hist)
                    return hist

    # If no real data can be found, return empty - NO SYNTHETIC FALLBACK
    logger.warning(f"🚫 DATA_INTEGRITY_BREACH: No real-world path found for {ticker}")
    return pd.DataFrame()

def save_to_vault(ticker: str, df: pd.DataFrame):
    conn = sqlite3.connect(DB_PATH)
    try:
        # Ensure correct date format for SQL
        df_save = df.copy()
        if 'Date' in df_save.columns:
            df_save['Date'] = pd.to_datetime(df_save['Date']).dt.strftime('%Y-%m-%d')
        df_save.to_sql("historical_data", conn, if_exists="append", index=False)
        conn.execute("DELETE FROM historical_data WHERE rowid NOT IN (SELECT max(rowid) FROM historical_data GROUP BY ticker, Date)")
        conn.commit()
    finally: conn.close()

def get_vault_data(ticker: str) -> pd.DataFrame:
    if not DB_PATH.exists(): return pd.DataFrame()
    conn = sqlite3.connect(DB_PATH)
    try:
        df = pd.read_sql(f"SELECT * FROM historical_data WHERE ticker = '{ticker}'", conn)
        if not df.empty: df['Date'] = pd.to_datetime(df['Date'])
        return df
    except: return pd.DataFrame()
    finally: conn.close()

async def update_vault(tickers: list[str]):
    for t in tickers:
        get_nse_data(t)
        await asyncio.sleep(0.1)

COMMAND_CENTER_TICKERS = [
    "RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK", "SBIN", "BHARTIARTL", "ITC", "LT", "AXISBANK",
    "KOTAKBANK", "HINDUNILVR", "ASIANPAINT", "TITAN", "MARUTI", "BAJFINANCE", "SUNPHARMA", "ADANIENT",
    "ULTRACEMCO", "JSWSTEEL", "M&M", "TATASTEEL", "NTPC", "POWERGRID", "HCLTECH", "ONGC", "COALINDIA",
    "ADANIPORTS", "GRASIM", "BAJAJ-AUTO", "WIPRO", "NESTLEIND", "TECHM", "HINDALCO", "LTIM", "BRITANNIA",
    "SBILIFE", "BPCL", "DRREDDY", "TATACONSUM", "EICHERMOT", "BAJAJFINSV", "INDUSINDBK", "CIPLA", "DIVISLAB",
    "APOLLOHOSP", "HEROMOTOCO", "UPL", "ZOMATO", "HAL", "TATAMOTORS", "BEL", "TRENT", "VBL",
    "DIXON", "MAHINDCIE", "IRFC", "RVNL", "MAZDOCK"
]
