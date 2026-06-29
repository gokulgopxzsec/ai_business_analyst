import yfinance as yf
import pandas as pd
import requests
import logging

logging.basicConfig(level=logging.INFO)

def test_fetch_with_session(ticker, period="1y"):
    print(f"--- TESTING FETCH WITH SESSION for {ticker} ({period}) ---")
    
    # Define professional headers
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Connection": "keep-alive",
        "Upgrade-Insecure-Requests": "1",
        "Cache-Control": "max-age=0"
    }
    
    session = requests.Session()
    session.headers.update(headers)
    
    try:
        # First, just try a GET to yahoo finance to establish cookies in the session
        print(f"Establishing session cookies...")
        session.get("https://finance.yahoo.com", timeout=10)
        
        # Now try to download using the session
        df = yf.download(
            ticker, 
            period=period, 
            session=session, 
            progress=False, 
            threads=False,
            auto_adjust=True
        )
        
        print(f"Dataframe empty: {df.empty}")
        if not df.empty:
            print(f"Columns: {df.columns}")
            print(f"Shape: {df.shape}")
            print(f"Latest Price: {df['Close'].iloc[-1]}")
            return True
        else:
            print("!!! NO DATA RETURNED even with session !!!")
            return False
            
    except Exception as e:
        print(f"!!! SESSION ERROR: {e}")
        return False

if __name__ == "__main__":
    test_fetch_with_session("^NSEI")
    print("\n" + "="*50 + "\n")
    test_fetch_with_session("INR=X")
