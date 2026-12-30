# Secure Admin Starter (React + Express)

A two-layer restricted admin starter template:
- **Frontend (React + Vite on Vercel):** Uses Vercel Routing Middleware (`proxy.js`) to block unauthorized IPs/requests at the edge, and `React.lazy()` to code-split the admin bundle.
- **Backend (Express on Render):** Uses network-level IP/edge-secret gating (`adminGate.js`) paired with token verification.

## Quick Start

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm start
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Visit `http://localhost:5173/internal-ops-portal` and enter your `ADMIN_API_TOKEN` from `backend/.env`.
