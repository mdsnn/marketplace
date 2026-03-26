# MarketHub — Multi-vendor Marketplace Admin

Full-stack marketplace admin dashboard. FastAPI backend + React/TypeScript/Vite frontend.

## Quick Start

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8006
# API at http://localhost:8006
# Docs at http://localhost:8006/docs
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# App at http://localhost:5173
```

## Features

- 🏪 **Sellers** — full CRUD with commission rates per seller, revenue/balance tracking, activate/deactivate
- 📦 **Products** — listings across all stores, stock tracking (color-coded low stock), sales count, emoji icons
- 🛒 **Orders** — GMV + commission breakdown per order, inline status updates (pending → confirmed → shipped → delivered)
- 💸 **Payouts** — pending balance cards per seller, process payouts with balance validation, full payout history
- 📊 **Dashboard** — GMV, platform revenue, seller count, product count, category breakdown, quick nav cards
- 🎲 **Demo seed** — one click populates 5 sellers, 12 products, 30 orders across all categories

## How commission works
- Each seller has a configurable commission rate (e.g. 12%)
- When an order is placed: `subtotal × commission% = platform revenue`
- Seller balance = total earned − total paid out
- Payouts validated against available balance

## Structure
```
marketplace/
├── backend/
│   ├── main.py            ← FastAPI (sellers, products, orders, payouts, stats, demo seed)
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── types/         ← TypeScript interfaces
    │   ├── api/           ← axios API calls
    │   ├── components/    ← Sidebar, Modal, StatusBadge
    │   └── pages/         ← Dashboard, Sellers, Products, Orders, Payouts
    └── ...config files
```

## Stack
- **Backend**: FastAPI, uvicorn
- **Frontend**: React 18, TypeScript, Vite, Axios, CSS Modules
