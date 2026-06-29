from fastapi import APIRouter, HTTPException, Query
from engines.markets import fetch_deep_history

router = APIRouter()

# Map UI asset types to real market tickers
TICKER_MAP = {
    "nifty": "^NSEI",
    "usdinr": "INR=X",
    "bonds": "^IN10YT",
    "mutual_fund": "0P0000XW91.BO" # SBI Bluechip
}

@router.get("/api/markets")
async def get_market_data(
    asset_type: str = Query(..., description="nifty, usdinr, bonds, or mutual_fund"),
    timeframe: str = Query("15y", description="Data horizon (e.g., 6mo, 1y, 5y, 15y)")
):
    """
    Returns deep historical market data with weekend gap-filling and multi-tier fallbacks.
    """
    if asset_type not in TICKER_MAP:
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid asset_type. Supported types: {list(TICKER_MAP.keys())}"
        )
        
    ticker = TICKER_MAP[asset_type]
    
    # We execute this in an async-friendly way although fetch_deep_history is sync-cached
    data = fetch_deep_history(ticker=ticker, period=timeframe)
    
    if not data:
        raise HTTPException(
            status_code=503, 
            detail=(
                "The Financial Market Bridge (Yahoo Finance) is currently unresponsive or blocking the request. "
                "This usually happens during peak traffic or server-side maintenance. Please try a shorter timeframe or wait 60 seconds."
            )
        )
        
    return {
        "asset": asset_type, 
        "ticker": ticker, 
        "timeframe": timeframe, 
        "history": data,
        "integrity": "verified_forward_fill"
    }
