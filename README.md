# Pulse — Real-Time Crypto Portfolio Tracker

A full-stack cryptocurrency portfolio tracker with live prices and custom price alerts. Built with React (Tailwind v4), Node/Express, and MongoDB, backed by live market data from the CoinGecko API.

![Stack](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=000) ![Stack](https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss&logoColor=fff) ![Stack](https://img.shields.io/badge/Node-Express-339933?logo=node.js&logoColor=fff) ![Stack](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=fff)

## Features

- **Authentication** — JWT-based register/login, passwords hashed with bcrypt.
- **Portfolio tracking** — add holdings (coin, quantity, average buy price); the app computes live value, cost basis, and profit/loss in real time, with weighted-average cost when you add to an existing position.
- **Live market data** — prices, 24h change, market cap, and 7-day sparklines pulled from the public CoinGecko API, cached server-side to stay within free-tier rate limits.
- **Price alerts** — set a target price and direction (above/below) for any coin. A server-side cron job checks active alerts every 60 seconds against live prices and flips them to "triggered." The frontend polls this status and fires a **browser notification** the moment it sees a newly triggered alert, plus shows it in an in-app alerts feed.
- **Markets browser** — searchable table of the top 50 coins by market cap with live prices and trend sparklines.
- **Coin search/autocomplete** — backed by CoinGecko's `/search` endpoint when adding a holding or alert.

## Tech stack

**Frontend**: React 18, React Router, Tailwind CSS v4, Recharts (sparklines), Axios, lucide-react icons.
**Backend**: Node.js, Express, MongoDB + Mongoose, JWT auth, bcryptjs, node-cron (alert watcher), node-fetch (CoinGecko calls).

## Project structure

```
crypto-tracker/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── models/                   # User, Holding, Alert schemas
│   ├── controllers/               # Route handlers
│   ├── routes/                    # Express routers
│   ├── utils/
│   │   ├── coingecko.js          # CoinGecko API wrapper with caching
│   │   ├── alertWatcher.js       # Cron job that checks alert conditions
│   │   ├── authMiddleware.js     # JWT route protection
│   │   └── generateToken.js
│   └── server.js
└── frontend/
    └── src/
        ├── components/            # Reusable UI (modals, navbar, ticker tape, etc.)
        ├── pages/                  # Portfolio, Markets, Alerts, Login, Register
        ├── context/                # Auth + Portfolio (global state, polling, notifications)
        ├── services/                # Axios API clients
        └── utils/format.js        # Currency/percent/quantity formatters
```

## Setup

### Prerequisites
- Node.js 18+
- A MongoDB database — either [local MongoDB](https://www.mongodb.com/try/download/community) or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```
MONGODB_URI=mongodb://localhost:27017/crypto-tracker     # or your Atlas connection string
JWT_SECRET=replace_with_a_long_random_string
PORT=5000
CLIENT_URL=http://localhost:5173
```

Run it:
```bash
npm run dev      # nodemon, auto-restarts on changes
# or
npm start        # plain node
```

The API runs on `http://localhost:5000`, with a health check at `GET /api/health`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env   # default already points at localhost:5000/api
npm run dev
```

Open `http://localhost:5173`.

### 3. Try it out

1. Register an account.
2. Go to **Markets**, find a coin, click the bell icon to create a price alert — or go to **Portfolio** and add a holding you actually own.
3. Allow browser notifications when prompted (Alerts page also has a banner to enable this later).
4. Watch the ticker tape at the top and your portfolio value update live.

## How the price-alert pipeline works

1. You create an alert: coin, target price, direction (`above`/`below`).
2. Every 60 seconds, a `node-cron` job on the backend (`utils/alertWatcher.js`) fetches live prices for every coin with an active alert and checks the condition.
3. A match flips the alert's `status` to `triggered` and stores the price/time it happened.
4. The frontend polls `/api/alerts` every 30 seconds. When it sees an alert it hasn't shown yet flip to `triggered`, it fires a `Notification` (if you granted permission) and surfaces it in the in-app Alerts feed.

This server-side check means alerts still trigger even if you're not actively looking at the tab — the *notification* needs the tab open (or a future service-worker upgrade) to fire, but the detection itself doesn't depend on the frontend being open.

## API reference

All routes are prefixed with `/api`. Routes marked 🔒 require `Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Log in |
| GET | `/auth/me` 🔒 | Current user |
| GET | `/coins/search?q=` | Search coins |
| GET | `/coins/top?limit=` | Top coins by market cap |
| GET | `/coins/markets?ids=` | Market data for specific coin ids |
| GET | `/coins/my-market-data` 🔒 | Market data for your holdings + alert coins |
| GET | `/coins/:coinId/chart?days=` | Historical chart data |
| GET/POST | `/holdings` 🔒 | List / add holdings |
| PUT/DELETE | `/holdings/:id` 🔒 | Update / remove a holding |
| GET/POST | `/alerts` 🔒 | List / create alerts |
| PUT/DELETE | `/alerts/:id` 🔒 | Update (e.g. dismiss) / remove an alert |

## Notes on the CoinGecko free tier

This app uses CoinGecko's public, keyless endpoint (`api.coingecko.com`), which has a modest rate limit. The backend caches responses in memory for 30–60 seconds and batches requests so the app stays well within that limit even with several users. If you outgrow it, swap in a CoinGecko API key (Demo or Pro plan) by adding the relevant header in `backend/utils/coingecko.js`.

## Deploying

- **Backend**: any Node host (Render, Railway, Fly.io). Set the same env vars as `.env.example`, plus a production `MONGODB_URI` (e.g. Atlas) and a real `CLIENT_URL`.
- **Frontend**: any static host (Vercel, Netlify). Set `VITE_API_URL` to your deployed backend's `/api` URL.
