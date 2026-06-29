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
# Use the ABI compatibility flag for Python 3.14+
export PYO3_USE_ABI3_FORWARD_COMPATIBILITY=1
source .venv/bin/activate || .venv/Scripts/activate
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