from fastapi import APIRouter, HTTPException
from engines.prediction import generate_neural_prediction
from engines.markets import normalize_ticker

router = APIRouter(prefix="/api/prediction", tags=["Neural Intelligence"])

@router.get("/30d")
async def get_30d_forecast(ticker: str):
    """
    Returns a unified technical-sentimental 30-day outlook for a stock.
    Handles user-friendly names via normalization.
    """
    # Standardize input using the robust normalization utility
    formatted_ticker = normalize_ticker(ticker)

    prediction = await generate_neural_prediction(formatted_ticker)
    
    if "error" in prediction:
        raise HTTPException(status_code=503, detail=prediction["error"])
        
    return prediction
