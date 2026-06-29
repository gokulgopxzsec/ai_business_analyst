import json
import os
import numpy as np
import httpx
from typing import List, Dict, Any

# Configuration
OLLAMA_BASE_URL = "http://localhost:11434"
EMBEDDING_MODEL = "nomic-embed-text:latest"
VECTOR_MEMORY_FILE = os.path.join("state", "vector_memory.json")

async def get_embedding(text: str) -> List[float]:
    """Fetches high-accuracy vector embedding from local Ollama."""
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(f"{OLLAMA_BASE_URL}/api/embeddings", json={
                "model": EMBEDDING_MODEL,
                "prompt": text
            })
            resp.raise_for_status()
            return resp.json().get("embedding", [])
    except Exception as e:
        print(f"DEBUG: Vector Embedding Failed: {e}")
        return []

async def store_insight(content: str, tag: str):
    """Embeds and persists new content into the local high-fidelity vector store."""
    vector = await get_embedding(content)
    if not vector:
        return

    # Load existing memory
    memory = []
    if os.path.exists(VECTOR_MEMORY_FILE):
        try:
            with open(VECTOR_MEMORY_FILE, "r") as f:
                memory = json.load(f)
        except:
            memory = []

    # Construct and append the neural fragment
    memory.append({
        "content": content,
        "tag": tag,
        "vector": vector
    })

    # Save to state layer
    os.makedirs("state", exist_ok=True)
    with open(VECTOR_MEMORY_FILE, "w") as f:
        json.dump(memory, f)
    print(f"DEBUG: Insight successfully indexed in vector memory (Tag: {tag}).")

async def retrieve_context(query: str, top_k: int = 3) -> str:
    """Performs semantic search across past insights using manual cosine similarity."""
    if not os.path.exists(VECTOR_MEMORY_FILE):
        return ""

    query_vector = await get_embedding(query)
    if not query_vector:
        return ""

    try:
        with open(VECTOR_MEMORY_FILE, "r") as f:
            memory = json.load(f)
    except:
        return ""

    if not memory:
        return ""

    q_vec = np.array(query_vector)
    scored_memories = []

    for entry in memory:
        m_vec = np.array(entry["vector"])
        
        # Cosine Similarity Calculation: (A . B) / (||A|| * ||B||)
        dot_product = np.dot(q_vec, m_vec)
        norm_q = np.linalg.norm(q_vec)
        norm_m = np.linalg.norm(m_vec)
        
        similarity = dot_product / (norm_q * norm_m) if (norm_q * norm_m) > 0 else 0
        scored_memories.append((similarity, entry["content"]))

    # Rank by semantic relevance
    scored_memories.sort(key=lambda x: x[0], reverse=True)

    # Reconstruct top context blocks
    top_matches = [content for score, content in scored_memories[:top_k] if score > 0.4]
    return "\n\n".join(top_matches) if top_matches else ""

async def add_analytical_memory(content: str, source_type: str = "deep_fundamental_dive"):
    """
    Alias wrapper to ensure compatibility with harvester scripts.
    Maps to internal store_insight logic.
    """
    await store_insight(content, tag=source_type)
