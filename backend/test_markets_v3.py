import yfinance as yf
import pandas as pd
import requests
import datetime

def test_diverse_fetch():
    tickers = ["AAPL", "^NSEI", "INR=X"]
    today = datetime.date.today()
    start_date = today - datetime.timedelta(days=365)
    
    print(f"--- TESTING DIVERSE TICKERS starting from {start_date} ---")
    
    for ticker in tickers:
        print(f"\nFETCHING: {ticker}")
        try:
            # Try with specific dates
            df = yf.download(ticker, start=start_date.strftime("%Y-%m-%d"), progress=False)
            if not df.empty:
                print(f"✅ SUCCESS for {ticker}. Latest: {df['Close'].iloc[-1]}")
            else:
                print(f"❌ FAILED for {ticker} using dates.")
                
            # Try with period again but with a different method
            t = yf.Ticker(ticker)
            h = t.history(period="1mo")
            if not h.empty:
                print(f"✅ SUCCESS for {ticker} using .history('1mo')")
            else:
                print(f"❌ FAILED for {ticker} using .history('1mo')")
                
        except Exception as e:
            print(f"!!! ERROR for {ticker}: {e}")

if __name__ == "__main__":
    test_diverse_fetch()
