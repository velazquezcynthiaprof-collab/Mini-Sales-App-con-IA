
# Mini Sales App (Full Stack)

A minimal full-stack web app to manage sales: create a sale, view all sales, and evaluate sales with a score (1–5).

## Tech stack

- **Backend**: Node.js + Express (`server.js` at project root)
- **Frontend**: Next.js (App Router) in `/frontend`
- **Database**: SQLite (file-based)
- **Runtime**: Docker Compose

## Features

- **Create sale**: customer, product, amount
- **List sales**: view all sales with score (if evaluated)
- **Evaluate sale**: set/update score from 1 to 5

## Project structure (brief)

```
.
├─ package.json              # Backend dependencies + local dev script
├─ server.js                 # Express API + SQLite
├─ docker-compose.yml        # Runs backend + frontend together
├─ Dockerfile                # Backend image
├─ data/                     # SQLite file lives here (created at runtime)
└─ frontend/                 # Next.js app (UI + API proxy routes)
   ├─ app/
   │  ├─ page.js             # Main UI
   │  └─ api/                # Proxy routes to backend
   ├─ Dockerfile             # Frontend image
   └─ package.json
```

## How to run the project

```bash
docker compose up
```

- **Frontend**: http://localhost:3001
- **Backend**: http://localhost:3000

## Data persistence

SQLite stores data in `data/sales.db`. The `data/` directory is bind-mounted into the backend container so it survives container restarts.

## Run locally (without Docker)

Prerequisite: Node.js 18+ (Node 20 recommended).

From the project root:

```bash
npm install
npm run dev
```

- **Backend**: `http://localhost:3000`
- **Frontend**: `http://localhost:3001`

### Run services independently (optional)

Backend only:

```bash
npm start
```

Frontend only:

```bash
npm run dev --prefix frontend
```

## API endpoints (backend)

Base URL: `http://localhost:3000`

- **GET `/sales`**
  - Returns an array of sales.
- **POST `/sales`**
  - Creates a sale.
  - Body:
    - `customer` (string)
    - `product` (string)
    - `amount` (number)
- **POST `/sales/:id/evaluate`**
  - Adds/updates a score for a sale.
  - Body:
    - `score` (integer, 1–5)

## Notes (intentional simplicity)

- **No authentication**: intentionally omitted to keep the evaluation focused on fundamentals.
- **No ORM**: backend uses `sqlite3` directly for straightforward SQL operations.
- **Proxy pattern in frontend**: the UI calls Next.js API routes (e.g. `/api/sales`) which proxy to the backend. This keeps the browser-side code simple and avoids CORS issues in development and Docker.
- **Minimal state management**: React `useState` + reload after mutations to keep behavior predictable and easy to review.
