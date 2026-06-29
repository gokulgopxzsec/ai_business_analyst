# AI BI Analyst

A Data-to-Insight pipeline powered by Next.js, FastAPI, Pandas, and local Ollama inference.

## Features
- **In-memory Analytics**: Upload CSVs and compute deterministic KPIs locally using Pandas.
- **Local AI Insights**: Generate streaming executive summaries using a local Ollama model (no API costs, full privacy).
- **Interactive Visualizations**: View revenue trends across time with Recharts.

## Setup

1. Make sure you have Node 20+, Python 3.11+, and Ollama installed.
2. Run the setup script (Linux/macOS or Git Bash on Windows):
   ```bash
   ./setup.sh
   ```

## Running the Application

Terminal 1 (Backend):
```bash
cd backend
source .venv/bin/activate
uvicorn main:app --reload --port 8000
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

Terminal 3 (Ollama if not running as a daemon):
```bash
ollama serve
```

Access the UI at http://localhost:3000