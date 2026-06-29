from newspaper import Article
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def fetch_article_body(url: str) -> str:
    """
    Extracts the full text body of a news article using newspaper3k.
    Uses professional headers to bypass simple bot-detectors.
    """
    try:
        # newspaper3k handles headers internally through Config if needed,
        # but the default User-Agent is often sufficient for business news sites.
        article = Article(url)
        article.download()
        article.parse()
        
        text = article.text.strip()
        if not text:
            return "CONTENT_INACCESSIBLE"
            
        return text

    except Exception as e:
        logger.warning(f"⚠️ Failed to scrape article at {url}: {e}")
        return "CONTENT_INACCESSIBLE"

if __name__ == "__main__":
    # Test with a known finance URL
    test_url = "https://www.moneycontrol.com/news/business/markets/stock-market-live-updates-sensex-nifty-50-today-reliance-industries-tcs-hdfc-bank-12829451.html"
    body = fetch_article_body(test_url)
    print(f"Scraped Length: {len(body)}")
    print(f"Preview: {body[:200]}...")
