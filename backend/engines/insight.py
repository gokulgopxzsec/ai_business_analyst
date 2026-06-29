import httpx
import json
import os
import asyncio
from typing import Any, AsyncGenerator
from fastapi import HTTPException
from engines.memory import retrieve_context, store_insight

OLLAMA_BASE_URL = "http://localhost:11434"
ROUTER_MODEL = "phi4-mini:latest"
ANALYTICAL_MODEL = "qwen3:8b"
SUMMARIZATION_MODEL = "llama3:latest"

async def classify_intent(query: str) -> str:
    """Uses phi4-mini to intelligently route the query to the correct neural engine."""
    system_instruction = (
        "You are an intent classifier. Categorize the user query into exactly one word: 'ANALYZE' "
        "if the query requires mathematical calculations, data synthesis, or chart plotting; "
        "otherwise return 'SUMMARIZE'."
    )
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(f"{OLLAMA_BASE_URL}/api/generate", json={
                "model": ROUTER_MODEL,
                "system": system_instruction,
                "prompt": query,
                "stream": False,
                "options": {"temperature": 0.1}
            })
            resp.raise_for_status()
            intent = resp.json().get("response", "SUMMARIZE").strip().upper()
            # Sanitize output
            return "ANALYZE" if "ANALYZE" in intent else "SUMMARIZE"
    except Exception as e:
        print(f"DEBUG: Intent Classification Failed: {e}. Defaulting to SUMMARIZE.")
        return "SUMMARIZE"

async def stream_insight(kpis: dict, user_query: str) -> AsyncGenerator[str, None]:
    """
    NEURAL ORCHESTRATION PIPELINE:
    1. Classify Intent via Router (phi4-mini)
    2. Retrieve Context via Vector Brain (nomic-embed)
    3. Branch Execution (qwen3 for math vs llama3 for summaries)
    4. Persist result back to vector brain.
    """
    # 1. Classification
    intent = await classify_intent(user_query)
    print(f"DEBUG: Routing Query to {intent} Engine.")

    # 2. RAG Retrieval
    background_context = await retrieve_context(user_query)

    # 3. Model & Prompt Selection
    if intent == "ANALYZE":
        target_model = ANALYTICAL_MODEL
        system_prompt = (
            "You are a Senior Data Analyst. Prioritize hard mathematical accuracy, macro-trend processing, "
            "and precise data synthesis. Reference the provided context if relevant."
        )
    else:
        target_model = SUMMARIZATION_MODEL
        system_prompt = (
            "You are a Senior Executive Analyst. Provide a crisp corporate summary with exactly three "
            "high-density bullet points. Focus on strategic implications."
        )

    # Prepare complete payload
    data_context = json.dumps(kpis, indent=2)
    prompt = (
        f"USER_QUERY: {user_query}\n\n"
        f"CURRENT_DATASET_KPIs: {data_context}\n\n"
        f"HISTORICAL_CONTEXT: {background_context}\n\n"
        "Generate your response now:"
    )

    full_response_buffer = []

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            async with client.stream("POST", f"{OLLAMA_BASE_URL}/api/generate", json={
                "model": target_model,
                "system": system_prompt,
                "prompt": prompt,
                "stream": True,
                "options": {"temperature": 0.3}
            }) as response:
                response.raise_for_status()
                async for line in response.aiter_lines():
                    if line.strip():
                        chunk = json.loads(line)
                        if token := chunk.get("response"):
                            full_response_buffer.append(token)
                            yield token
                        if chunk.get("done"):
                            break

        # 4. Neural Persistence (Fire and Forget)
        if full_response_buffer:
            final_text = "".join(full_response_buffer)
            asyncio.create_task(store_insight(final_text, intent.lower()))

    except Exception as e:
        print(f"DEBUG: Neural Orchestration Breach: {e}")
        yield f"Neural Pipeline Error: {str(e)}"
