import requests
import time
import datetime
import pandas as pd
import io

def test_direct_download(ticker):
    print(f"--- TESTING DIRECT DOWNLOAD for {ticker} ---")
    
    end_date = int(time.time())
    start_date = end_date - (365 * 24 * 60 * 60) # 1 year ago
    
    url = f"https://query1.finance.yahoo.com/v7/finance/download/{ticker}?period1={start_date}&period2={end_date}&interval=1d&events=history&includeAdjustedClose=true"
    
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
    }
    
    try:
        print(f"URL: {url}")
        resp = requests.get(url, headers=headers, timeout=15)
        print(f"Status Code: {resp.status_code}")
        
        if resp.status_code == 200:
            df = pd.read_csv(io.StringIO(resp.text))
            print(f"✅ SUCCESS! Retrieved {len(df)} rows.")
            print(df.head())
            return True
        else:
            print(f"❌ FAILED. Response text: {resp.text[:200]}")
            return False
            
    except Exception as e:
        print(f"!!! ERROR: {e}")
        return False

if __name__ == "__main__":
    test_direct_download("^NSEI")
