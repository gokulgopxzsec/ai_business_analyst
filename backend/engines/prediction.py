import json
import httpx
import os
import pandas as pd
import asyncio
import numpy as np
from datetime import datetime
from typing import Dict, Any
from engines.markets import fetch_deep_history
from engines.memory import retrieve_context

OLLAMA_BASE_URL = "http://localhost:11434"
PRIMARY_BRAIN = "llama3:latest"
SPECIALIST_BRAIN = "qwen2.5-coder:latest"

async def generate_neural_prediction(ticker: str) -> Dict[str, Any]:
    """
    STRICT LIVE ENGINE: Fuses Quantitative data and Linguistic Sentiment.
    NO SIMULATIONS ALLOWED.
    """
    print(f"🔮 DEBUG: Running Sovereign Fusion for {ticker}...")
    
    try:
        history = fetch_deep_history(ticker, period="1y")
        if not history:
            raise ValueError("Direct Market Exchange link failure. Data unavailable.")
        
        df = pd.DataFrame(history)
        latest_quants = history[-1]
        current_price = float(latest_quants['Close'])
        
        # 1. Real Metrics Calculation
        recent_vol = df['Volume'].tail(5).mean()
        avg_vol = df['Volume'].tail(20).mean()
        vol_v = recent_vol / avg_vol if (avg_vol and avg_vol > 0) else 1.0
        
        price_change = (current_price - df['Close'].iloc[-5]) / df['Close'].iloc[-5] if len(df) >= 5 else 0
        
        smart_money = "NEUTRAL"
        if vol_v > 1.2:
            smart_money = "ACCUMULATION" if price_change > 0 else "DISTRIBUTION"

        returns = df['Close'].pct_change()
        raw_std = returns.tail(30).std()
        volatility = round(raw_std * np.sqrt(252) * 100, 2) if not pd.isna(raw_std) else 0.0
        
        rsi = latest_quants.get('RSI_14', 50)
        risk_score = int(min(100, (volatility * 2) + (abs(rsi - 50))))

        sma_50 = float(latest_quants.get('SMA_50', 0))
        sma_health = round(((current_price - sma_50) / sma_50) * 100, 2) if sma_50 > 0 else 0.0
        
    except Exception as e:
        print(f"  ⚠️ Sovereign Sync Breach for {ticker}: {e}")
        return {"error": f"Sovereign Data Guard Violation: {str(e)}"}
    
    # 2. Fetch Sentimental Reality (RAG)
    sentiment_context = await retrieve_context(f"Latest real-world news for {ticker}", top_k=5)
    
    # 3. Construct the "Oracle" Prompt
    prompt = f"""
You are a Quantitative Trade Strategist. 
Task: Provide a multi-horizon outlook and specific price targets for {ticker}.
CONTEXT: STRICT_LIVE_DATA_ONLY. NO SIMULATION.

--- QUANTITATIVE MATRIX ---
Price: {current_price} | RSI: {rsi}
SMA 50: {sma_50} | SMA Distance: {sma_health}%
Volatility: {volatility}% | Volume Velocity: {vol_v:.2f}x
Smart Money Status: {smart_money}

--- LINGUISTIC SENTIMENT (RAG) ---
{sentiment_context if sentiment_context else "No specific recent news indexed."}

OUTPUT SCHEMA (JSON ONLY):
{{
  "ticker": "{ticker}",
  "current_price": {current_price},
  "technical_score": 0-100,
  "sentiment_score": 0-100,
  "risk_score": {risk_score},
  "smart_money_status": "{smart_money}",
  "probability_of_growth_30d": "0-100%",
  "targets": {{
     "day_trade_1d": 0.0,
     "swing_7d": 0.0,
     "positional_30d": 0.0
  }},
  "tactical_briefs": {{
     "intraday": "1-sentence day trading strategy.",
     "swing": "1-sentence short-term swing strategy.",
     "long_term": "1-sentence investment thesis."
  }},
  "consensus": "STRONG_BUY | BUY | HOLD | SELL",
  "reasoning": "Professional 2-sentence cross-asset justification."
}}
"""

    models_to_try = [PRIMARY_BRAIN, SPECIALIST_BRAIN]
    
    for model in models_to_try:
        try:
            print(f"  -> Attempting Synthesis with [{model}]...")
            async with httpx.AsyncClient(timeout=45.0) as client:
                resp = await client.post(f"{OLLAMA_BASE_URL}/api/generate", json={
                    "model": model,
                    "prompt": prompt,
                    "stream": False,
                    "format": "json",
                    "options": {"temperature": 0.0}
                })
                resp.raise_for_status()
                raw_json = resp.json().get("response", "{}")
                
                clean_json = raw_json.strip()
                if clean_json.startswith("```"):
                    clean_json = clean_json.split("\n", 1)[1].rsplit("\n", 1)[0].strip()
                
                result = json.loads(clean_json)
                result['raw_volatility'] = volatility
                result['raw_volume_velocity'] = round(vol_v, 2)
                result['timestamp'] = datetime.now().strftime("%Y-%m-%d %H:%M")
                
                return result

        except Exception as e:
            print(f"  ⚠️ Model [{model}] failed: {e}.")
            continue

    # NO HEURISTIC FALLBACKS ALLOWED. FORCE ERROR IF AI FAILS.
    return {"error": "Neural synthesis pipeline overloaded. Real-time consensus unavailable."}
