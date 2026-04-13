# 💰 Peso Pincher Web

A full-stack personal expense tracker built with **FastAPI + React**. Mobile and desktop responsive, with charts, budget tracking, and yearly analytics.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Recharts, React Router
- **Backend:** FastAPI, SQLite, SQLAlchemy, Pydantic
- **Charts:** Recharts (pie, bar, line)

## Features

- ✅ Add / edit / delete expenses
- ✅ Category classification (Food, Transport, Shopping, etc.)
- ✅ Monthly dashboard with pie + bar charts
- ✅ Budget limits per category with progress bars
- ✅ Full history with search + filters
- ✅ Yearly overview with trend line chart
- ✅ Fully responsive (mobile + desktop)
- ✅ Persistent SQLite database

## Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs on: `http://localhost:8000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

> The frontend proxies `/api` to the backend automatically via Vite config.

## Project Structure

```
peso-pincher/
├── backend/
│   ├── main.py          # All API routes
│   ├── models.py        # SQLAlchemy DB models
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── database.py      # SQLite connection
│   └── requirements.txt
└── frontend/
    └── src/
        ├── pages/
        │   ├── Dashboard.jsx   # Monthly summary + charts
        │   ├── History.jsx     # Full expense list + filters
        │   ├── Budgets.jsx     # Set limits per category
        │   └── Yearly.jsx      # Year-wide analytics
        ├── components/
        │   └── ExpenseModal.jsx
        ├── api/index.js        # Axios API calls
        ├── constants.js        # Categories, colors, months
        └── App.jsx             # Routing + nav layout
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/expenses` | List expenses (filterable) |
| POST | `/expenses` | Create expense |
| PUT | `/expenses/{id}` | Update expense |
| DELETE | `/expenses/{id}` | Delete expense |
| GET | `/budgets` | Get budgets |
| POST | `/budgets` | Set budget |
| GET | `/summary?month&year` | Monthly summary |
| GET | `/summary/yearly?year` | Yearly summary |
| GET | `/years` | Available years |
