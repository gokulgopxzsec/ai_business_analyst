from fastapi import APIRouter
from engines.news import get_processed_news

router = APIRouter(prefix="/api/news", tags=["Market Intelligence"])

@router.get("/sentiment")
async def fetch_news_sentiment():
    """
    Fetches real-time Indian business news and analyzes sentiment using phi4-mini.
    """
    return await get_processed_news()
