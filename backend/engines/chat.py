import httpx
import json
import os
import re
import io
import base64
import pandas as pd
import matplotlib
# Force matplotlib to not use any Xwindows backend before importing pyplot
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
from sklearn.cluster import KMeans
from sklearn.linear_model import LinearRegression
from typing import Any
from fastapi import HTTPException

OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")
REASONING_MODEL = os.environ.get("OLLAMA_MODEL", "llama3:latest")
CODER_MODEL = "qwen2.5-coder:latest" # Specialized for Python/Pandas logic

def extract_code(text: str) -> str:
    """Aggressively extracts and sanitizes python code from LLM output."""
    # 1. Standard markdown extraction
    match = re.search(r'```(?:python)?(.*?)```', text, re.DOTALL | re.IGNORECASE)
    if match:
        code = match.group(1).strip()
    else:
        # 2. Open-ended block extraction
        match = re.search(r'```(?:python)?(.*)', text, re.DOTALL | re.IGNORECASE)
        if match:
            code = match.group(1).strip()
        else:
            code = text.strip()
    
    # 3. Clean common LLM meta-garbage that leaks into code blocks
    lines = code.split('\n')
    cleaned_lines = []
    garbage_keywords = ['markdown', 'python', 'result =', 'code:', 'snippet:']
    
    for line in lines:
        # Only remove if the line IS exactly a garbage keyword (case insensitive)
        clean_line = line.strip().lower()
        if clean_line in garbage_keywords and len(line.strip().split()) == 1:
            continue
        cleaned_lines.append(line)
        
    code = '\n'.join(cleaned_lines).strip()
    return code.replace("```", "").strip()

async def ask_data(df: pd.DataFrame, query: str) -> tuple[str, str | None]:
    """
    NEURAL ORCHESTRATION (PHASE 1): 
    - Reasoning/Context via Llama 3
    - Exact Logic/Execution via Qwen Coder
    """
    from engines.memory import retrieve_context, add_analytical_memory
    memory_context = await retrieve_context(query)

    # Dataset metadata preparation
    sample_df = df.head(3).copy()
    for col in sample_df.columns:
        if pd.api.types.is_datetime64_any_dtype(sample_df[col]):
            sample_df[col] = sample_df[col].dt.strftime('%Y-%m-%d %H:%M:%S')
    sample_df = sample_df.where(pd.notnull(sample_df), None)

    schema = {"columns": list(df.columns), "dtypes": {col: str(dtype) for col, dtype in df.dtypes.items()}}
    
    from engines.analytics import REVENUE_ALIASES, ORDER_ALIASES, DATE_ALIASES, REGION_ALIASES, PRODUCT_ALIASES, _find_column_heuristic
    mappings = {
        "Revenue": _find_column_heuristic(df, REVENUE_ALIASES),
        "Date": _find_column_heuristic(df, DATE_ALIASES)
    }

    # 1. ORCHESTRATION: Select the best 'Brain'
    is_plotting = any(k in query.lower() for k in ["draw", "chart", "plot", "graph", "visualize"])
    is_complex = any(k in query.lower() for k in ["predict", "calculate", "sum", "average", "group", "trend", "percentage"])
    target_model = CODER_MODEL if (is_plotting or is_complex) else REASONING_MODEL

    system_prompt = f"""
You are an autonomous Senior Data Analyst.
You have a DataFrame `df`.
Schema: {json.dumps(schema)}
Target Metric Mappings: {json.dumps(mappings)}

LONG-TERM ANALYTICAL MEMORY & MARKET SENTIMENT (RAG):
{memory_context if memory_context else "No prior history for this query type."}

RULES:
1. Store your final human-readable conversational answer in a variable named `result`.
2. Do NOT use print().
3. Do NOT import modules. `pd`, `np`, `plt`, `LinearRegression` are pre-loaded.
4. Output ONLY the Python code block. No explanations.
5. If returning a list of items, convert to a comma-separated string using `.tolist()` and `", ".join()`.
6. Use modern Pandas syntax ('ME' for Month End).
7. CORPORATE INTELLIGENCE: If the user asks about a company's legitimacy, shell status, or director networks, use the "LONG-TERM ANALYTICAL MEMORY" section. It contains verified MCA-grade corporate profiles and director linkages indexed from our Ledger.
8. MARKET SENTIMENT: If the user asks about news or sentiment (e.g., "What is the sentiment on Reliance?"), use the LONG-TERM ANALYTICAL MEMORY section.
"""
    
    max_retries = 2
    last_error = ""
    
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            for attempt in range(max_retries):
                # Enhance prompt based on target model behavior
                prompt = query if not last_error else f"Execution failed: {last_error}. Rewrite the code correctly. Query: {query}"

                payload = {
                    "model": target_model,
                    "system": system_prompt,
                    "prompt": prompt,
                    "stream": False,
                    "options": {"temperature": 0.0, "num_ctx": 1024} # Strict precision
                }
                
                print(f"DEBUG: Neural Route -> [{target_model}] | Query: '{query}'")
                resp = await client.post(f"{OLLAMA_BASE_URL}/api/generate", json=payload)
                resp.raise_for_status()
                ai_text = resp.json().get("response", "")
                
                code = extract_code(ai_text)
                
                # Auto-wrap conversational responses that aren't code
                if "result =" not in code and target_model == REASONING_MODEL:
                    # Escape quotes for safety in result string
                    safe_msg = ai_text.replace('"', '\\"').replace('\n', ' ')
                    code = f'result = "{safe_msg}"'

                # Force Pandas 3.0 frequency aliases
                code = re.sub(r"(['\"])M(['\"])", r"\g<1>ME\g<2>", code)
                
                print(f"DEBUG: Executing Code:\n{code}\n{'-'*40}")
                
                local_vars = {
                    "df": df, "pd": pd, "plt": plt, "np": np, 
                    "LinearRegression": LinearRegression, "result": None, "fig": None
                }
                
                try:
                    exec(code, {}, local_vars)
                    data_result = local_vars.get("result")
                    if data_result is None: raise ValueError("Variable 'result' not found in execution.")
                    
                    await add_analytical_memory(f"Q: {query}\nA: {data_result}", "qa_interaction")

                    image_base64 = None
                    fig = local_vars.get("fig")
                    if fig is not None and isinstance(fig, plt.Figure):
                        buf = io.BytesIO()
                        fig.patch.set_facecolor('#09090b')
                        fig.savefig(buf, format="png", bbox_inches="tight")
                        buf.seek(0)
                        image_base64 = base64.b64encode(buf.read()).decode("utf-8")
                        plt.close(fig)
                    
                    return str(data_result), image_base64
                    
                except Exception as e:
                    print(f"DEBUG: Execution Error: {e}")
                    last_error = str(e)
            
            return f"The {target_model} engine hit a persistent logic wall: {last_error}", None
            
    except Exception as e:
        print(f"DEBUG: Neural Bridge Failure: {e}")
        raise HTTPException(status_code=500, detail=f"Neural Pipeline Breach: {str(e)}")