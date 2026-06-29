# GEMINI CLI — AI BI ANALYST: FULL BUILD PROMPT

> **Usage:** Paste this entire file into Gemini CLI as your initialization prompt.
> Run: `gemini --prompt gemini.md` or pipe via `cat gemini.md | gemini`

---

## SYSTEM CONTEXT & MISSION

You are an expert full-stack software architect and senior data engineer. Your task is to scaffold, design, and implement a complete, working **AI Business Intelligence Analyst** application from scratch. This is not a planning exercise — you will generate real, runnable code, real file structures, real configuration, and real logic.

The product is a **Data-to-Insight pipeline** that:

1. Accepts a CSV file upload from the user (e.g., sales reports, SaaS metrics, e-commerce data).
2. Automatically parses, cleans, and computes key business metrics from the CSV using Python + Pandas.
3. Passes those computed metrics as structured JSON into a locally running Ollama LLM (Llama 3.1 8B or Qwen 2.5 7B).
4. Streams back a human-readable, executive-grade business insight summary to the frontend.
5. Renders 3–4 KPI metric cards and one interactive chart (bar or line) using Recharts.

You will build this in a single working session. No authentication. No user profiles. No database (use in-memory Pandas DataFrames). No unnecessary complexity. Validate the core magic first.

---

## CONSTRAINTS & NON-NEGOTIABLES

- **No authentication layer.** No login screens, JWT tokens, OAuth flows, or session middleware. These are deferred to Phase 2.
- **No PostgreSQL or external database.** Use in-memory Pandas DataFrames for the active session. Optionally persist to a temp `.csv` or SQLite only if required for session reload.
- **No Docker required for Phase 1.** Generate plain shell scripts for setup.
- **No placeholder code.** Every function must be fully implemented. No `# TODO`, no `pass`, no `raise NotImplementedError`.
- **No fake data.** All analytics must run against the actual uploaded CSV.
- **Streaming must work.** The LLM insight response must stream token-by-token from FastAPI to Next.js using Server-Sent Events (SSE).
- **Ollama must be used.** No OpenAI API. No Anthropic API. Local inference only.
- **Python 3.11+.** Use modern Python typing (`dict[str, Any]`, not `Dict`).
- **Next.js 14+ App Router.** Use server components where appropriate, client components where interactivity is needed.
- **Tailwind CSS + shadcn/ui.** No custom CSS files unless absolutely necessary.
- **Recharts.** For the single interactive chart in Phase 1.

---

## TECH STACK — LOCKED

| Layer | Tool | Reason |
|---|---|---|
| Frontend Framework | Next.js 14 (App Router) | Fast DX, SSR, streaming support |
| UI Styling | Tailwind CSS + shadcn/ui | Immediate clean components, zero design debt |
| Charting | Recharts | Lightweight, React-native, works with shadcn |
| Backend Framework | FastAPI (Python) | Async, modern, streaming-ready |
| Data Engine | Pandas | Undisputed tabular data king |
| AI Engine | Ollama (local) | Zero cost, full privacy, M4/RTX compatible |
| Session Storage | In-memory (Python dict + DataFrame) | No DB overhead in Phase 1 |
| Dev Environment | Node 20+ / Python 3.11+ / Ollama 0.3+ | Current stable versions |

---

## MONOREPO FILE STRUCTURE

Generate the following complete directory and file tree. Every file listed must be created with full contents:

```
ai-bi-analyst/
├── README.md
├── .gitignore
├── setup.sh                          # One-command dev setup script
│
├── backend/
│   ├── main.py                       # FastAPI app entry point
│   ├── requirements.txt              # All Python dependencies
│   ├── .env.example                  # Environment variable template
│   │
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── upload.py                 # POST /api/upload — CSV ingestion
│   │   ├── analytics.py              # GET  /api/analytics — KPI computation
│   │   └── insights.py              # GET  /api/insights/stream — SSE stream
│   │
│   ├── engines/
│   │   ├── __init__.py
│   │   ├── ingestion.py              # Module A: CSV parsing + cleaning
│   │   ├── analytics.py              # Module B: Deterministic metric computation
│   │   └── insight.py               # Module C: Ollama prompt + streaming
│   │
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py               # Pydantic request/response models
│   │
│   └── state/
│       ├── __init__.py
│       └── session.py               # In-memory session: stores active DataFrame
│
└── frontend/
    ├── package.json
    ├── tailwind.config.ts
    ├── tsconfig.json
    ├── next.config.ts
    │
    ├── app/
    │   ├── layout.tsx               # Root layout with font + theme
    │   ├── page.tsx                 # Main dashboard page (server component)
    │   ├── globals.css
    │   │
    │   └── api/
    │       └── proxy/
    │           └── route.ts         # Optional: Next.js proxy to FastAPI
    │
    ├── components/
    │   ├── dropzone.tsx             # Drag-and-drop CSV uploader
    │   ├── kpi-banner.tsx           # 3–4 metric cards auto-rendered
    │   ├── insight-panel.tsx        # Streaming text display panel
    │   ├── revenue-chart.tsx        # Recharts bar/line chart
    │   └── generate-button.tsx      # "Generate Executive Summary" CTA
    │
    └── lib/
        ├── api.ts                   # Typed API client functions
        ├── types.ts                 # Shared TypeScript interfaces
        └── utils.ts                 # shadcn utility (cn function)
```

---

## PHASE 1 — FOUR FEATURES TO BUILD (IN ORDER)

### FEATURE 1: THE DROPZONE

**File:** `frontend/components/dropzone.tsx`

Build a drag-and-drop CSV file upload component with the following behavior:

- Accepts only `.csv` files. Reject all other formats with an inline error message: `"Only .csv files are accepted."`
- On drag-enter: highlight the drop zone with a dashed border color change (use Tailwind `border-blue-500`).
- On drop or file input change: immediately POST the file to `http://localhost:8000/api/upload` using `FormData`.
- While uploading: show a spinner inside the drop zone. Disable re-upload.
- On success: call a parent `onUploadSuccess(data: UploadResponse)` callback prop.
- On failure: show the error message returned by FastAPI inline.
- Use `useCallback` to memoize the drag handlers.
- Use `useRef` for the hidden `<input type="file">`.

**File:** `backend/routers/upload.py`

```
POST /api/upload
Content-Type: multipart/form-data
Body: file (CSV)

Response 200:
{
  "session_id": "abc123",
  "rows": 1200,
  "columns": ["date", "region", "product", "revenue", "orders"],
  "preview": [ ...first 5 rows as list of dicts... ]
}
```

Implementation requirements:
- Use `python-multipart` to receive the file.
- Pass raw bytes to `engines/ingestion.py`.
- Store the cleaned DataFrame in `state/session.py` keyed by `session_id` (use `uuid4()`).
- Return column names, row count, and a 5-row preview.

---

### FEATURE 2: THE AUTO-KPI BANNER

**File:** `backend/engines/analytics.py` — `compute_kpis(df: pd.DataFrame) -> dict[str, Any]`

This function receives the cleaned DataFrame and computes the following metrics deterministically. No LLM involved here. Pure Pandas:

**Required KPIs (compute all of these):**

```python
{
  "total_revenue": float,            # df["revenue"].sum()
  "total_orders": int,               # df["orders"].sum() or df.shape[0]
  "average_order_value": float,      # total_revenue / total_orders
  "revenue_growth_rate": float,      # (latest_period - previous_period) / previous_period * 100
  "top_region": str,                 # df.groupby("region")["revenue"].sum().idxmax()
  "top_product": str,                # df.groupby("product")["revenue"].sum().idxmax()
  "worst_region": str,               # .idxmin()
  "worst_product": str,              # .idxmin()
  "period_start": str,               # df["date"].min().strftime("%Y-%m-%d")
  "period_end": str,                 # df["date"].max().strftime("%Y-%m-%d")
  "revenue_by_period": list[dict],   # [{"period": "2024-01", "revenue": 12000}, ...]
  "revenue_by_region": list[dict],   # [{"region": "North", "revenue": 45000}, ...]
}
```

**Column name detection logic:**
The CSV column names may vary. Implement fuzzy column detection:

```python
REVENUE_ALIASES = ["revenue", "sales", "amount", "total", "gmv", "net_sales"]
ORDER_ALIASES = ["orders", "transactions", "count", "units", "quantity"]
DATE_ALIASES = ["date", "order_date", "created_at", "timestamp", "week", "month"]
REGION_ALIASES = ["region", "area", "territory", "location", "state", "city"]
PRODUCT_ALIASES = ["product", "sku", "item", "category", "product_name"]
```

Match by lowercased column names. If no match found, raise a descriptive `ValueError` explaining which column type is missing.

**File:** `backend/routers/analytics.py`

```
GET /api/analytics?session_id=abc123

Response 200:
{
  "kpis": { ...full KPI dict... },
  "chart_data": [ ...revenue_by_period list... ]
}
```

**File:** `frontend/components/kpi-banner.tsx`

Render 4 KPI cards using shadcn `Card` component:
- Total Revenue (formatted as currency: `$1,234,567`)
- Total Orders (formatted with commas: `12,345`)
- Average Order Value (formatted as currency)
- Revenue Growth Rate (colored: green if positive ≥ 0, red if negative, with arrow icons `↑` / `↓`)

Cards animate in with a staggered fade-up on mount (CSS `animation-delay` with Tailwind).

---

### FEATURE 3: THE "GENERATE EXECUTIVE SUMMARY" BUTTON + STREAMING INSIGHT PANEL

This is the core value proposition of the entire product. Get this right.

**File:** `backend/engines/insight.py`

Implement `stream_insight(kpis: dict[str, Any]) -> AsyncGenerator[str, None]`

**Step 1 — Build the prompt template:**

```python
def build_prompt(kpis: dict[str, Any]) -> str:
    return f"""
You are a senior business intelligence analyst presenting to a C-suite executive.
You have been given the following computed metrics from a business data report:

--- BUSINESS METRICS ---
Reporting Period: {kpis['period_start']} to {kpis['period_end']}
Total Revenue: ${kpis['total_revenue']:,.2f}
Total Orders: {kpis['total_orders']:,}
Average Order Value: ${kpis['average_order_value']:,.2f}
Revenue Growth Rate: {kpis['revenue_growth_rate']:+.1f}%
Top Performing Region: {kpis['top_region']}
Underperforming Region: {kpis['worst_region']}
Top Product: {kpis['top_product']}
Underperforming Product: {kpis['worst_product']}
--- END METRICS ---

Write a concise executive summary with exactly 3 bullet points.
Each bullet point must:
- Start with a bold label (e.g., **Revenue Trend:**, **Regional Performance:**, **Strategic Recommendation:**)
- Be 1–2 sentences maximum
- Be direct, specific, and data-driven — reference the actual numbers
- End with one concrete, actionable recommendation

Do NOT use hedging language like "may", "might", "could potentially".
Do NOT add introductory or closing paragraphs.
Output ONLY the 3 bullet points. Nothing else.
"""
```

**Step 2 — Stream from Ollama:**

```python
import httpx
import json

OLLAMA_BASE_URL = "http://localhost:11434"
OLLAMA_MODEL = "llama3.1:8b"  # Configurable via env var

async def stream_insight(kpis: dict[str, Any]) -> AsyncGenerator[str, None]:
    prompt = build_prompt(kpis)
    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": True,
        "options": {
            "temperature": 0.3,
            "top_p": 0.9,
            "num_predict": 512
        }
    }
    async with httpx.AsyncClient(timeout=120.0) as client:
        async with client.stream("POST", f"{OLLAMA_BASE_URL}/api/generate", json=payload) as response:
            response.raise_for_status()
            async for line in response.aiter_lines():
                if line.strip():
                    chunk = json.loads(line)
                    if token := chunk.get("response"):
                        yield token
                    if chunk.get("done"):
                        break
```

**File:** `backend/routers/insights.py`

```
GET /api/insights/stream?session_id=abc123
Response: text/event-stream (SSE)

Each event:
data: <token>\n\n

Final event:
data: [DONE]\n\n
```

```python
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from state.session import get_session
from engines.analytics import compute_kpis
from engines.insight import stream_insight

router = APIRouter()

@router.get("/api/insights/stream")
async def insights_stream(session_id: str):
    df = get_session(session_id)
    kpis = compute_kpis(df)

    async def event_generator():
        async for token in stream_insight(kpis):
            yield f"data: {token}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        }
    )
```

**File:** `frontend/components/insight-panel.tsx`

Client component. Renders the streaming text output.

- Shows a pulsing skeleton while loading.
- Streams tokens into a `useState` string using `EventSource`.
- Renders markdown-lite: bold text (`**label:**`) must render as `<strong>`.
- Shows a blinking cursor `▊` at the end while streaming.
- On `[DONE]`: stop cursor, show a "Copy to Clipboard" button.

**File:** `frontend/components/generate-button.tsx`

- Large, prominent CTA button using shadcn `Button` with `size="lg"`.
- Label: `"Generate Executive Summary"`
- Disabled + shows spinner while streaming is active.
- On click: triggers the SSE connection and passes token handler down via prop.

---

### FEATURE 4: ONE INTERACTIVE REVENUE CHART

**File:** `frontend/components/revenue-chart.tsx`

Build a responsive Recharts chart component:

- Default chart type: `BarChart` for period-based data (monthly/weekly).
- Toggle button: allows switching between `BarChart` and `LineChart` without losing data.
- X-axis: `period` (e.g., `"2024-01"`, `"2024-02"`)
- Y-axis: `revenue` (formatted as `$1.2M`, `$450K` shorthand)
- Tooltip: show exact revenue value on hover, formatted as full currency.
- Bar color: `#3b82f6` (blue-500). Line color: `#10b981` (emerald-500).
- Responsive: use `<ResponsiveContainer width="100%" height={320}>`.
- Include a chart title: `"Revenue Over Time"`.
- Animate bars on mount using Recharts default animation.

---

## BACKEND — COMPLETE IMPLEMENTATIONS

### `backend/engines/ingestion.py` — Module A

```python
import pandas as pd
import io
from datetime import datetime

def ingest_csv(raw_bytes: bytes) -> pd.DataFrame:
    """
    Parse raw CSV bytes into a cleaned Pandas DataFrame.
    - Strips whitespace from all string columns
    - Normalizes column names to lowercase with underscores
    - Attempts to parse date columns automatically
    - Drops fully empty rows
    - Converts numeric columns to float
    """
    df = pd.read_csv(io.BytesIO(raw_bytes))

    # Normalize column names
    df.columns = [
        col.strip().lower().replace(" ", "_").replace("-", "_")
        for col in df.columns
    ]

    # Drop fully empty rows
    df.dropna(how="all", inplace=True)

    # Strip whitespace from string columns
    str_cols = df.select_dtypes(include="object").columns
    df[str_cols] = df[str_cols].apply(lambda col: col.str.strip())

    # Attempt date parsing
    for col in df.columns:
        if any(alias in col for alias in ["date", "created", "timestamp", "week", "month"]):
            try:
                df[col] = pd.to_datetime(df[col], infer_datetime_format=True, errors="coerce")
            except Exception:
                pass

    return df
```

### `backend/state/session.py` — In-Memory Session

```python
import pandas as pd
from uuid import uuid4
from fastapi import HTTPException

_sessions: dict[str, pd.DataFrame] = {}

def create_session(df: pd.DataFrame) -> str:
    session_id = str(uuid4())
    _sessions[session_id] = df
    return session_id

def get_session(session_id: str) -> pd.DataFrame:
    if session_id not in _sessions:
        raise HTTPException(status_code=404, detail=f"Session '{session_id}' not found. Please re-upload your CSV.")
    return _sessions[session_id]

def delete_session(session_id: str) -> None:
    _sessions.pop(session_id, None)

def list_sessions() -> list[str]:
    return list(_sessions.keys())
```

### `backend/main.py` — FastAPI Entry Point

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import upload, analytics, insights

app = FastAPI(
    title="AI BI Analyst API",
    description="Data-to-Insight pipeline powered by Pandas + Ollama",
    version="0.1.0"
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

@app.get("/health")
async def health():
    return {"status": "ok", "ollama_model": "llama3.1:8b"}
```

### `backend/requirements.txt`

```
fastapi==0.111.0
uvicorn[standard]==0.30.1
python-multipart==0.0.9
pandas==2.2.2
httpx==0.27.0
pydantic==2.7.4
python-dotenv==1.0.1
```

---

## FRONTEND — COMPLETE IMPLEMENTATIONS

### `frontend/lib/types.ts`

```typescript
export interface UploadResponse {
  session_id: string;
  rows: number;
  columns: string[];
  preview: Record<string, unknown>[];
}

export interface KPIData {
  total_revenue: number;
  total_orders: number;
  average_order_value: number;
  revenue_growth_rate: number;
  top_region: string;
  top_product: string;
  worst_region: string;
  worst_product: string;
  period_start: string;
  period_end: string;
  revenue_by_period: { period: string; revenue: number }[];
  revenue_by_region: { region: string; revenue: number }[];
}

export interface AnalyticsResponse {
  kpis: KPIData;
  chart_data: { period: string; revenue: number }[];
}
```

### `frontend/lib/api.ts`

```typescript
const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function uploadCSV(file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE_URL}/api/upload`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail ?? "Upload failed");
  }
  return res.json();
}

export async function fetchAnalytics(sessionId: string): Promise<AnalyticsResponse> {
  const res = await fetch(`${BASE_URL}/api/analytics?session_id=${sessionId}`);
  if (!res.ok) throw new Error("Failed to fetch analytics");
  return res.json();
}

export function createInsightStream(
  sessionId: string,
  onToken: (token: string) => void,
  onDone: () => void
): EventSource {
  const source = new EventSource(
    `${BASE_URL}/api/insights/stream?session_id=${sessionId}`
  );
  source.onmessage = (e) => {
    if (e.data === "[DONE]") {
      source.close();
      onDone();
    } else {
      onToken(e.data);
    }
  };
  source.onerror = () => source.close();
  return source;
}
```

### `frontend/app/page.tsx` — Main Dashboard

```typescript
"use client";

import { useState } from "react";
import { Dropzone } from "@/components/dropzone";
import { KPIBanner } from "@/components/kpi-banner";
import { RevenueChart } from "@/components/revenue-chart";
import { InsightPanel } from "@/components/insight-panel";
import { GenerateButton } from "@/components/generate-button";
import { uploadCSV, fetchAnalytics, createInsightStream } from "@/lib/api";
import type { UploadResponse, AnalyticsResponse } from "@/lib/types";

export default function Dashboard() {
  const [upload, setUpload] = useState<UploadResponse | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [insight, setInsight] = useState<string>("");
  const [streaming, setStreaming] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (file: File) => {
    setLoading(true);
    try {
      const uploadData = await uploadCSV(file);
      setUpload(uploadData);
      const analyticsData = await fetchAnalytics(uploadData.session_id);
      setAnalytics(analyticsData);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = () => {
    if (!upload) return;
    setInsight("");
    setStreaming(true);
    createInsightStream(
      upload.session_id,
      (token) => setInsight((prev) => prev + token),
      () => setStreaming(false)
    );
  };

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 p-8">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight">AI BI Analyst</h1>
        <p className="text-gray-400 mt-1">Drop your CSV. Get executive-grade insights instantly.</p>
      </header>

      {!upload && <Dropzone onUploadSuccess={handleUpload} loading={loading} />}

      {upload && (
        <div className="space-y-8">
          <p className="text-sm text-gray-500">
            ✓ Loaded <strong>{upload.rows.toLocaleString()}</strong> rows · {upload.columns.length} columns ·
            Session: <code className="text-xs">{upload.session_id.slice(0, 8)}…</code>
          </p>

          {analytics && (
            <>
              <KPIBanner kpis={analytics.kpis} />
              <RevenueChart data={analytics.chart_data} />
              <GenerateButton onClick={handleGenerate} disabled={streaming} loading={streaming} />
              {(insight || streaming) && (
                <InsightPanel text={insight} streaming={streaming} />
              )}
            </>
          )}
        </div>
      )}
    </main>
  );
}
```

---

## SETUP SCRIPT

### `setup.sh`

```bash
#!/bin/bash
set -e

echo "=== AI BI Analyst — Dev Setup ==="

# Check prerequisites
command -v python3 >/dev/null || { echo "ERROR: python3 not found"; exit 1; }
command -v node >/dev/null || { echo "ERROR: node not found"; exit 1; }
command -v ollama >/dev/null || { echo "ERROR: ollama not found. Install from https://ollama.com"; exit 1; }

# Pull Ollama model
echo "[1/4] Pulling Ollama model..."
ollama pull llama3.1:8b

# Backend setup
echo "[2/4] Setting up Python backend..."
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
cd ..

# Frontend setup
echo "[3/4] Setting up Next.js frontend..."
cd frontend
npm install
cd ..

echo "[4/4] Setup complete!"
echo ""
echo "To start:"
echo "  Terminal 1: cd backend && source .venv/bin/activate && uvicorn main:app --reload --port 8000"
echo "  Terminal 2: cd frontend && npm run dev"
echo "  Terminal 3: ollama serve (if not already running)"
echo ""
echo "Open: http://localhost:3000"
```

---

## SAMPLE CSV FORMAT (FOR TESTING)

The analytics engine must correctly handle this CSV structure (generate a sample at `sample_data/ecommerce_sales.csv`):

```csv
date,region,product,revenue,orders
2024-01-05,North,Widget Pro,12400,124
2024-01-12,South,Widget Lite,8200,182
2024-01-19,North,Widget Ultra,19800,66
2024-01-26,East,Widget Pro,7600,76
2024-02-02,West,Widget Lite,6100,135
2024-02-09,North,Widget Ultra,22100,74
2024-02-16,South,Widget Pro,5400,54
2024-02-23,East,Widget Lite,9300,206
2024-03-01,North,Widget Pro,15200,152
2024-03-08,West,Widget Ultra,18700,62
2024-03-15,South,Widget Lite,4100,91
2024-03-22,East,Widget Pro,11300,113
```

**Expected outputs for this sample:**
- Total Revenue: `$140,200`
- Total Orders: `1,335`
- AOV: `~$105.02`
- Top Region: `North`
- Worst Region: `South`
- Growth Rate: computed from Jan total → Mar total

---

## ERROR HANDLING REQUIREMENTS

### Backend
- All endpoints must return structured errors: `{"detail": "Human-readable message"}`
- `ingestion.py`: If CSV is malformed, return `400` with `"CSV could not be parsed: {error}"`
- `analytics.py`: If required columns are missing, return `422` with `"Missing column type: revenue. Expected one of: revenue, sales, amount, total"`
- `insights.py`: If Ollama is unreachable, return `503` with `"AI engine unavailable. Ensure Ollama is running: ollama serve"`
- Session not found: return `404` with `"Session not found. Please re-upload your CSV."`

### Frontend
- Show inline error messages (never alert dialogs).
- On upload failure: display error inside the Dropzone component.
- On analytics failure: display error banner above KPI cards.
- On stream failure: show `"Failed to generate insight. Please try again."` in the InsightPanel.

---

## ENVIRONMENT VARIABLES

### `backend/.env.example`

```env
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1:8b
OLLAMA_TEMPERATURE=0.3
OLLAMA_MAX_TOKENS=512
MAX_FILE_SIZE_MB=50
CORS_ORIGINS=http://localhost:3000
```

### `frontend/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## OLLAMA COMPATIBILITY NOTES

- **M4 Pro (24GB unified RAM):** Use `llama3.1:8b` or `qwen2.5:7b`. Both fit in RAM with headroom. Expected token speed: 40–80 tokens/sec.
- **RTX 4050 (6GB VRAM):** Use `llama3.1:8b` with 4-bit quantization (`llama3.1:8b-instruct-q4_K_M`). Expected token speed: 60–120 tokens/sec.
- **CPU-only fallback:** Use `qwen2.5:3b` for faster response at reduced quality.

To check which models are available: `ollama list`
To pull the recommended model: `ollama pull llama3.1:8b`

---

## EXECUTION ORDER

Generate all files in this exact sequence to avoid import errors:

1. `backend/state/session.py`
2. `backend/models/schemas.py`
3. `backend/engines/ingestion.py`
4. `backend/engines/analytics.py`
5. `backend/engines/insight.py`
6. `backend/routers/upload.py`
7. `backend/routers/analytics.py`
8. `backend/routers/insights.py`
9. `backend/main.py`
10. `backend/requirements.txt`
11. `backend/.env.example`
12. `frontend/lib/types.ts`
13. `frontend/lib/utils.ts`
14. `frontend/lib/api.ts`
15. `frontend/components/dropzone.tsx`
16. `frontend/components/kpi-banner.tsx`
17. `frontend/components/revenue-chart.tsx`
18. `frontend/components/generate-button.tsx`
19. `frontend/components/insight-panel.tsx`
20. `frontend/app/globals.css`
21. `frontend/app/layout.tsx`
22. `frontend/app/page.tsx`
23. `frontend/package.json`
24. `frontend/tailwind.config.ts`
25. `frontend/tsconfig.json`
26. `frontend/next.config.ts`
27. `sample_data/ecommerce_sales.csv`
28. `setup.sh`
29. `.gitignore`
30. `README.md`

---

## DEFINITION OF DONE

The build is complete when:

- [ ] Dragging a `.csv` file onto the Dropzone uploads it and returns a session ID within 2 seconds.
- [ ] 4 KPI cards render immediately after upload with correct values.
- [ ] The revenue bar chart renders with correct X/Y axis labels and tooltips.
- [ ] Clicking "Generate Executive Summary" starts streaming text into the InsightPanel within 3 seconds.
- [ ] The streamed output contains exactly 3 bold-labeled bullet points referencing real data values.
- [ ] The blinking cursor stops when streaming completes.
- [ ] "Copy to Clipboard" copies the full insight text.
- [ ] Switching between Bar and Line chart works without data loss.
- [ ] The `setup.sh` script runs end-to-end on a clean machine.
- [ ] All FastAPI endpoints return structured JSON errors for all failure cases.

---

## BEGIN GENERATION

Start now. Generate every file completely, in the execution order listed above. Do not summarize, skip, or abbreviate any file. Output each file with a clear header comment showing its path, followed by the complete contents.

When all files are generated, output a final checklist confirming each file was created and list the two terminal commands needed to start the dev servers.
