import yfinance as yf
import pandas as pd
import logging

logging.basicConfig(level=logging.INFO)

def test_fetch(ticker, period="15y"):
    print(f"--- TESTING FETCH for {ticker} ({period}) ---")
    try:
        # Test with standard download
        df = yf.download(ticker, period=period, interval="1d")
        print(f"Dataframe empty: {df.empty}")
        if not df.empty:
            print(f"Columns: {df.columns}")
            print(f"Shape: {df.shape}")
            print(f"First 5 rows:\n{df.head()}")
        else:
            print("!!! NO DATA RETURNED !!!")
            
        # Test with Ticker object as alternative
        print("\n--- TESTING TICKER OBJECT ---")
        t = yf.Ticker(ticker)
        hist = t.history(period=period)
        print(f"History empty: {hist.empty}")
        if not hist.empty:
            print(f"History shape: {hist.shape}")
            
    except Exception as e:
        print(f"!!! CRITICAL ERROR: {e}")

if __name__ == "__main__":
    test_fetch("^NSEI") # Nifty
    print("\n" + "="*50 + "\n")
    test_fetch("INR=X") # USD/INR
