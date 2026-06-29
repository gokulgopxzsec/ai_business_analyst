from newsapi import NewsApiClient
import httpx
import requests
import os
import asyncio
import time
import json
import re
from typing import List, Dict, Any
from engines.memory import add_analytical_memory
from engines.news_scraper import fetch_article_body

# Secure API Configuration
NEWS_API_KEY = "f38f180b5c0a49d08c2d941f857ab8f0"
GNEWS_API_KEY = "881fadf57b155cdfb4162b5941720fcb"
OLLAMA_BASE_URL = "http://localhost:11434"
SENTIMENT_MODEL = "phi4-mini:latest"

# Initialize client
newsapi = NewsApiClient(api_key=NEWS_API_KEY)

# --- Manual Async-Safe Cache ---
_news_cache_data = None
_news_cache_time = 0
CACHE_TTL = 3600 # 1 hour

async def analyze_sentiment_complex(title: str, body: str = "") -> Dict[str, str]:
    """
    Uses local phi4-mini to perform deep linguistic analysis on news content.
    Returns JSON with sentiment and a brief reasoning.
    """
    content_to_analyze = body if (body and body != "CONTENT_INACCESSIBLE") else title
    # Truncate body if too long for prompt limits
    if len(content_to_analyze) > 2500:
        content_to_analyze = content_to_analyze[:2500] + "..."

    prompt = f"""
    Analyze the sentiment of this Indian financial news dispatch. 
    Focus on the impact for stock market investors.

    CONTENT: {content_to_analyze}

    RETURN ONLY A JSON OBJECT:
    {{
      "sentiment": "POSITIVE" | "NEGATIVE" | "NEUTRAL",
      "reasoning": "1-sentence explanation of why you chose this sentiment."
    }}
    """
    
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(f"{OLLAMA_BASE_URL}/api/generate", json={
                "model": SENTIMENT_MODEL,
                "prompt": prompt,
                "stream": False,
                "format": "json",
                "options": {"temperature": 0.1}
            })
            resp.raise_for_status()
            raw_response = resp.json().get("response", "{}")
            analysis = json.loads(raw_response)
            
            return {
                "sentiment": analysis.get("sentiment", "NEUTRAL").upper(),
                "reasoning": analysis.get("reasoning", "Linguistic cues suggest a neutral market stance.")
            }
    except Exception as e:
        print(f"DEBUG: Deep Sentiment Analysis Error: {e}")
        return {
            "sentiment": "NEUTRAL",
            "reasoning": "Cognitive sync failure during deep analysis."
        }

def fetch_raw_articles() -> List[Dict[str, Any]]:
    """Fetches news using multiple sources."""
    print(f"📡 DEBUG: Initiating Multi-Source News Sync...")
    
    # 1. Try GNews
    try:
        url = f"https://gnews.io/api/v4/search?q=Indian%20Stock%20Market&lang=en&max=10&apikey={GNEWS_API_KEY}"
        resp = requests.get(url, timeout=10)
        if resp.status_code == 200:
            articles = resp.json().get("articles", [])
            if articles: return articles
    except: pass

    # 2. Try NewsAPI Headlines
    try:
        response = newsapi.get_top_headlines(category='business', country='in', language='en')
        articles = response.get('articles', [])
        if articles: return articles
    except: pass

    # 3. Try NewsAPI Search
    try:
        response = newsapi.get_everything(q='Nifty 50 OR Sensex', language='en', sort_by='publishedAt', page_size=15)
        articles = response.get('articles', [])
        if articles: return articles
    except: pass

    return []

async def get_processed_news() -> List[Dict[str, Any]]:
    """
    Fetches, scrapes full text, and performs deep sentiment analysis.
    """
    global _news_cache_data, _news_cache_time
    current_time = time.time()
    
    if _news_cache_data and (current_time - _news_cache_time < CACHE_TTL):
        return _news_cache_data

    raw_articles = fetch_raw_articles()
    if not raw_articles:
        return []

    processed_list = []
    # Limit to top 10 for deep analysis to maintain speed
    for art in raw_articles[:10]:
        title = art.get('title', 'N/A')
        if not title or title == "[Removed]": continue
        
        url = art.get('url', '#')
        source = art.get('source', {}).get('name', 'Market Daily')
        
        # --- NEW: Full Body Extraction ---
        body_text = fetch_article_body(url)
        is_deep = body_text != "CONTENT_INACCESSIBLE"
        
        # --- NEW: Deep Sentiment Analysis ---
        analysis = await analyze_sentiment_complex(title, body_text if is_deep else "")
        
        # Ticker Correlation
        ticker = "GENERAL"
        tickers = ["RELIANCE", "TCS", "HDFC", "TATA MOTORS", "ZOMATO", "INFY", "SBI", "WIPRO", "ADANI"]
        for t in tickers:
            if t.lower() in title.lower():
                ticker = t
                break
        
        item = {
            "headline": title,
            "source": source,
            "sentiment": analysis["sentiment"],
            "reasoning": analysis["reasoning"],
            "ticker": ticker,
            "url": url,
            "is_deep_analysis": is_deep
        }
        processed_list.append(item)
        
        # Save to RAG
        content_for_rag = (
            f"DEEP_NEWS_SENTIMENT: {title} | "
            f"SCORE: {analysis['sentiment']} | "
            f"REASONING: {analysis['reasoning']} | "
            f"TICKER: {ticker}"
        )
        asyncio.create_task(add_analytical_memory(content_for_rag, source_type="deep_news_sentiment"))

    _news_cache_data = processed_list
    _news_cache_time = current_time
    return processed_list
