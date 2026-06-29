from fastapi import APIRouter, HTTPException
import pandas as pd
import numpy as np
import httpx
import json
import asyncio
from typing import Dict, Any, List
from engines.market_data import get_nse_data, get_vault_data, COMMAND_CENTER_TICKERS
from engines.memory import add_analytical_memory, retrieve_context

router = APIRouter(prefix="/api/trade", tags=["Neural Command Center"])

OLLAMA_BASE_URL = "http://localhost:11434"
PRIMARY_BRAIN = "llama3:latest"

def calculate_technical_indicators(df: pd.DataFrame) -> pd.DataFrame:
    """Computes technical indicators for prediction logic."""
    df['SMA_20'] = df['Close'].rolling(window=20).mean()
    df['SMA_50'] = df['Close'].rolling(window=50).mean()
    
    # RSI
    delta = df['Close'].diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    df['RSI_14'] = 100 - (100 / (1 + rs))
    
    # Volatility (Annualized)
    df['Volatility'] = df['Close'].pct_change().rolling(window=30).std() * np.sqrt(252) * 100
    
    return df.ffill()

async def generate_tactical_brief(ticker: str, technicals: Dict[str, Any], context: str) -> Dict[str, Any]:
    """Uses LLM to synthesize a tactical trade blueprint."""
    prompt = f"""
    You are a Senior Systems Architect and Tactical Trader.
    Stock: {ticker}
    Current Price: {technicals['price']}
    RSI: {technicals['rsi']:.2f}
    SMA 50: {technicals['sma_50']:.2f}
    Volatility: {technicals['volatility']:.2f}%
    
    MACRO CONTEXT: {context}

    Task: Provide 3 Targets and 3 Strategic Briefs.
    RETURN ONLY JSON:
    {{
      "targets": [target1, target2, target3],
      "briefs": {{
        "intraday": "Day trading logic.",
        "swing": "7-day logic.",
        "long_term": "Fundamental thesis."
      }},
      "consensus": "BUY | HOLD | SELL"
    }}
    """
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(f"{OLLAMA_BASE_URL}/api/generate", json={
                "model": PRIMARY_BRAIN,
                "prompt": prompt,
                "stream": False,
                "format": "json"
            })
            result = json.loads(resp.json()['response'])
            return result
    except:
        # Heuristic fallback
        return {
            "targets": [technicals['price']*1.02, technicals['price']*1.05, technicals['price']*1.12],
            "briefs": {
                "intraday": "Range bound. Watch for volume surge.",
                "swing": "Accumulate on dips near SMA 50.",
                "long_term": "Steady growth expected as per macro-indicators."
            },
            "consensus": "HOLD"
        }

@router.get("/predict/{ticker}")
async def get_trade_prediction(ticker: str):
    """Retrieves OHLCV, calculates technicals, and returns a tactical blueprint."""
    # 1. Fetch Data (NSE first, then Vault)
    df = get_nse_data(ticker, days=365)
    if df.empty:
        df = get_vault_data(ticker)
    
    if df.empty:
        raise HTTPException(status_code=404, detail=f"Sovereign data link failure for {ticker}")

    # 2. Calculate Indicators
    df = calculate_technical_indicators(df)
    latest = df.iloc[-1]
    
    tech_summary = {
        "price": float(latest['Close']),
        "rsi": float(latest['RSI_14']),
        "sma_50": float(latest['SMA_50']),
        "volatility": float(latest['Volatility'])
    }

    # 3. Retrieve Context
    context = await retrieve_context(f"Latest economic impact for {ticker} in India", top_k=3)

    # 4. Generate Neural Brief
    prediction = await generate_tactical_brief(ticker, tech_summary, context)
    
    # 5. Index to Memory
    await add_analytical_memory(f"TACTICAL_BRIEF for {ticker}: {prediction['consensus']} | Reasoning: {prediction['briefs']['long_term']}", "tactical_brief")

    return {
        "ticker": ticker,
        "current_data": tech_summary,
        "historical": df.tail(100).to_dict(orient="records"),
        "prediction": prediction
    }

@router.get("/matrix")
async def get_market_matrix():
    """Aggregates Intraday Risk Index for the top 60 stocks."""
    matrix = []
    # This is a heavy operation, in production this should be cached
    # For now, let's process a subset or use vault data only for speed
    for ticker in COMMAND_CENTER_TICKERS[:20]: # Limit for demo speed
        df = get_vault_data(ticker)
        if df.empty: continue
        
        df = calculate_technical_indicators(df)
        latest = df.iloc[-1]
        
        # Risk Score: 0-100 based on Volatility (Avg Vol ~25%)
        vol = float(latest['Volatility'])
        risk_score = min(100, int((vol / 40) * 100))
        
        # Accumulation/Distribution Logic
        # Accumulation: Price > SMA20 AND RSI > 50
        status = "NEUTRAL"
        if latest['Close'] > latest['SMA_20'] and latest['RSI_14'] > 55:
            status = "ACCUMULATION"
        elif latest['Close'] < latest['SMA_20'] and latest['RSI_14'] < 45:
            status = "DISTRIBUTION"

        matrix.append({
            "ticker": ticker,
            "price": float(latest['Close']),
            "risk_score": risk_score,
            "status": status,
            "volatility": vol
        })
    
    return matrix
