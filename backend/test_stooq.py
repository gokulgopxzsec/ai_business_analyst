import requests
import pandas as pd
import io

def test_stooq(ticker):
    print(f"--- TESTING STOOQ for {ticker} ---")
    # Stooq ticker for Nifty 50 is often ^NSE or similar. Let's try USDINR first.
    url = f"https://stooq.com/q/d/l/?s={ticker}&i=d"
    
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
    }
    
    try:
        print(f"URL: {url}")
        resp = requests.get(url, headers=headers, timeout=15)
        print(f"Status Code: {resp.status_code}")
        
        if resp.status_code == 200 and len(resp.text) > 100:
            df = pd.read_csv(io.StringIO(resp.text))
            print(f"✅ SUCCESS! Retrieved {len(df)} rows.")
            print(df.head())
            return True
        else:
            print(f"❌ FAILED. Response text snippet: {resp.text[:200]}")
            return False
            
    except Exception as e:
        print(f"!!! ERROR: {e}")
        return False

if __name__ == "__main__":
    test_stooq("USDINR") # USD/INR on Stooq
    print("\n" + "="*50 + "\n")
    test_stooq("^NKX") # Nikkei on Stooq (just to test index)
