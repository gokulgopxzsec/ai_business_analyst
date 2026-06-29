from fastapi import APIRouter, HTTPException
from engines.screener import get_top_stocks

router = APIRouter(prefix="/api/screener", tags=["Screener"])

@router.get("/top")
async def fetch_top_stocks():
    """
    STRICT LIVE ACCESS: Returns real-time batch stock data.
    Raises 503 if market data bridge is offline.
    """
    data = get_top_stocks()
    
    if not data:
        raise HTTPException(
            status_code=503, 
            detail=(
                "The Live Market Data Bridge is currently unresponsive. "
                "Yahoo Finance may be blocking batch requests due to high traffic. "
                "Please wait 60 seconds and attempt to re-establish the connection."
            )
        )
        
    return data
