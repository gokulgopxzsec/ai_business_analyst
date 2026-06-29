import requests
import pandas as pd
import io
import time

def get_real_market_data(ticker):
    """
    Attempts to download real market data using the direct CSV download link.
    This bypasses the yfinance JSON API which is currently blocking.
    """
    print(f"📡 ATTEMPTING DIRECT SOVEREIGN FETCH: {ticker}")
    
    end_time = int(time.time())
    start_time = end_time - (365 * 24 * 60 * 60) # 1 year
    
    # Using a different Yahoo query endpoint (v7 download)
    url = f"https://query1.finance.yahoo.com/v7/finance/download/{ticker}?period1={start_time}&period2={end_time}&interval=1d&events=history&includeAdjustedClose=true"
    
    headers = {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/csv"
    }
    
    try:
        response = requests.get(url, headers=headers, timeout=15)
        if response.status_code == 200:
            df = pd.read_csv(io.StringIO(response.text))
            print(f"✅ SUCCESS: {len(df)} real rows retrieved for {ticker}")
            return df
        else:
            print(f"❌ FAILED: Status {response.status_code}")
            return None
    except Exception as e:
        print(f"❌ ERROR: {e}")
        return None

if __name__ == "__main__":
    # Test with Nifty and Reliance
    get_real_market_data("^NSEI")
    get_real_market_data("RELIANCE.NS")
