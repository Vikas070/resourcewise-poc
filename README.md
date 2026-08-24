# ResourceWise — Commodity Price Dashboard (POC)

A small proof-of-concept dashboard built to demonstrate working with ResourceWise's
stack: a **CherryPy** backend and a **React + TypeScript** frontend.

The backend simulates a live commodity market (crude oil, gold, silver, wheat,
copper, etc.) with prices ticking on a random walk every 2 seconds via
APScheduler. The frontend polls this feed and renders it as a live dashboard:
KPI price cards, a sortable data grid, a per-commodity trend chart, and toast
alerts when a price moves beyond a threshold.

## Stack

**Backend** — CherryPy (REST API), APScheduler (background price simulation), NumPy (random walk)

**Frontend** — React 19, TypeScript, Vite, MUI (`material`, `x-data-grid`, `icons-material`), TanStack Query, Recharts, Notistack, Tailwind CSS, Axios, Day.js

## Project structure

```
resourcewise-poc/
├── backend/     # CherryPy API + price simulation
└── frontend/    # React + TypeScript dashboard
```

## Prerequisites

- Python 3.10+
- Node.js 20+ and npm

## Running the backend

```bash
cd backend
python -m venv .venv
./.venv/Scripts/pip install -r requirements.txt   # macOS/Linux: .venv/bin/pip
./.venv/Scripts/python server.py                   # macOS/Linux: .venv/bin/python
```

The API starts on **http://127.0.0.1:8080**.

- `GET /api/commodities/` — current snapshot for all commodities
- `GET /api/commodities/?symbol=GC&history=1` — rolling price history for one symbol

## Running the frontend

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

The dashboard opens on **http://localhost:5173**.

> The backend must be running first — the frontend polls it every 2 seconds and
> CORS is locked to `http://localhost:5173`.

## What to look at

- Click any KPI card or grid row to select a commodity and see its live trend chart.
- A snackbar alert fires automatically when a commodity's price moves ±1.5% or more.
