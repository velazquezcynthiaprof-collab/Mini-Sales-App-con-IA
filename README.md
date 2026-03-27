
# Mini Sales App (Full Stack)

A minimal full-stack web app to manage sales: create a sale, view all sales, and evaluate sales with a score (1–5).

## Tech stack

- **Backend**: Node.js + Express
- **Frontend**: Next.js (App Router)
- **Database**: SQLite (file-based)
- **Runtime**: Docker Compose (recommended)

## Features

- **Create sale**: customer, product, amount
- **List sales**: view all sales with score (if evaluated)
- **Evaluate sale**: set/update score from 1 to 5

## Project structure (brief)

```
.
├─ package.json              # Root workspace + unified dev command
├─ docker-compose.yml        # Runs backend + frontend together
├─ backend/                  # Express API + SQLite
│  ├─ server.js
│  ├─ package.json
│  ├─ Dockerfile
│  └─ sales.db               # SQLite database file (persisted)
└─ frontend/                 # Next.js app (UI + API proxy routes)
   ├─ app/
   │  ├─ page.js             # Main UI
   │  └─ api/                # Proxy routes to backend
   ├─ Dockerfile             # Frontend container
   └─ package.json
```

## Run with Docker (recommended)

Prerequisite: Docker Desktop (Windows/macOS) or Docker Engine (Linux).

From the project root:

```bash
docker compose up --build
```

Open:

- **Frontend**: `http://localhost:3001`
- **Backend**: `http://localhost:3000`

### Data persistence

The backend uses SQLite and stores data in `backend/sales.db`. Docker Compose mounts it into the backend container, so data persists between runs.

## Run locally (without Docker)

Prerequisite: Node.js 18+ (Node 20 recommended).

From the project root:

```bash
npm install
npm run dev
```

This single command starts both apps concurrently:

- **Backend**: `http://localhost:3000`
- **Frontend**: `http://localhost:3001`

### Run services independently (optional)

Backend only:

```bash
npm run dev --prefix backend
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

