\---

\# SYSTEM CONTEXT \& MISSION

You are an expert full-stack software architect. We are upgrading the AI BI Analyst platform. 

We have placed two new official government CSV files in `backend/data/`:

1\. `trend-of-sector-share-of-tertiary-sector-from-2011-12-to-2024-25.csv`

2\. `district-wise-work-seekers.csv`



\*\*Your mission is to write the backend engine to ingest these CSVs, expose them via a FastAPI endpoint, and update the Next.js frontend to visualize this economic data alongside our live MSME data.\*\*



\## 1. CREATE `backend/engines/kerala\_economics.py`

Write this complete file. It must load the CSVs from `backend/data/` using pandas on initialization. 

\- It must have a `get\_tertiary\_trend()` method returning `year` and `gsdp`.

\- It must have a `get\_work\_seekers(district)` method returning `district`, `general`, `professional`, and `total`.



\## 2. CREATE `backend/routers/economics.py`

Write a FastAPI router with a `GET /api/economics/kerala` endpoint. It must accept an optional `district` query string and return a JSON payload with `tertiary\_trend` and `work\_seekers` arrays.



\## 3. UPDATE `backend/main.py`

Modify `main.py` to:

1\. Import `kerala\_db` from `engines.kerala\_economics`.

2\. Import the `economics` router.

3\. Add an `@app.on\_event("startup")` hook that calls `kerala\_db.initialize\_data()`.

4\. Include the `economics` router in the app.



\## 4. UPDATE `frontend/app/msme-tracker/page.tsx`

Modify the existing React component to:

1\. Add a `const \[econData, setEconData] = useState<any>(null);` state.

2\. In the `fetchStats` callback, execute a `Promise.all` to fetch BOTH the existing `/api/gov/msme-latest` AND the new `/api/economics/kerala?district=...` endpoints simultaneously.

3\. Add two new Recharts components below the existing charts, only visible if `econData` exists:

&#x20;  - An `AreaChart` displaying `econData.tertiary\_trend` (Consumer Spend Trajectory).

&#x20;  - A stacked `BarChart` displaying `econData.work\_seekers` (Regional Talent Matrix - General vs. Professional).

4\. Use dark-mode friendly Tailwind and Recharts styling (zinc, emerald, blue).



\## OUTPUT REQUIREMENTS

Output the complete, updated code for all 4 files. Do not use placeholders like `# ... rest of file`. Output them fully so they can be written directly to the disk.

\---

