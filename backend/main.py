from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from routers import upload, analytics, insights, chat, export, gov_data, economics, markets, screener, news, prediction, trade, geospatial, corporate, strategy, webhooks, apify
from engines.kerala_economics import kerala_db

app = FastAPI(
    title="AI BI Analyst API",
    description="Data-to-Insight pipeline powered by Pandas + Ollama",
    version="0.1.0"
)

@app.on_event("startup")
async def startup_event():
    """Initializes static economic data on app startup."""
    kerala_db.initialize_data()
    # Note: update_vault could be triggered here but it's heavy, 
    # we'll leave it as a manual trigger for now or background task
    from engines.market_data import update_vault, COMMAND_CENTER_TICKERS
    # asyncio.create_task(update_vault(COMMAND_CENTER_TICKERS))

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    print(f"DEBUG: Validation Error for {request.url}")
    print(f"DEBUG: {exc.errors()}")
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors()},
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, tags=["Ingestion"])
app.include_router(analytics.router, tags=["Analytics"])
app.include_router(insights.router, tags=["Insights"])
app.include_router(chat.router, tags=["Conversational"])
app.include_router(export.router, tags=["Export"])
app.include_router(gov_data.router, tags=["Gov Data"])
app.include_router(economics.router, tags=["Economics"])
app.include_router(markets.router, tags=["Financials"])
app.include_router(screener.router, tags=["Screener"])
app.include_router(news.router, tags=["Market Intelligence"])
app.include_router(prediction.router, tags=["Neural Intelligence"])
app.include_router(trade.router, tags=["Neural Command Center"])
app.include_router(geospatial.router, tags=["Sovereign Intelligence"])
app.include_router(corporate.router, tags=["Corporate Intelligence"])
app.include_router(strategy.router, tags=["Sovereign Intelligence"])
app.include_router(webhooks.router, tags=["System Hooks"])
app.include_router(apify.router, tags=["System Orchestration"])

@app.get("/health")
async def health():
    return {"status": "ok", "ollama_model": "llama3:latest"}
