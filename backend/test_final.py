import yfinance as yf
import pandas as pd
import datetime

def test_final_yfinance():
    ticker = "^NSEI"
    print(f"--- TESTING FINAL YFINANCE for {ticker} ---")
    
    try:
        # Use specific start date and disable progress/threads
        df = yf.download(
            ticker, 
            start="2010-01-01", 
            end=datetime.date.today().strftime("%Y-%m-%d"),
            progress=False,
            threads=False,
            auto_adjust=True
        )
        
        print(f"Dataframe empty: {df.empty}")
        if not df.empty:
            print(f"Retrieved {len(df)} rows.")
            print(df.tail())
            return True
        else:
            print("!!! NO DATA RETURNED !!!")
            return False
            
    except Exception as e:
        print(f"!!! ERROR: {e}")
        return False

if __name__ == "__main__":
    test_final_yfinance()
