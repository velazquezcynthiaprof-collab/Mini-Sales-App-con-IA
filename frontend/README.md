# Sales Frontend (Next.js)

Minimal frontend for the sales backend.

## Requirements

- Node.js 18+ (recommended)
- Backend running at `http://localhost:3000`

## Run

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

3. Open:

`http://localhost:3001`

## Optional environment variable

If your backend URL changes, set:

`BACKEND_URL=http://localhost:3000`

## Project structure

- `app/layout.js` - Root layout
- `app/page.js` - Main UI (list, create, evaluate)
- `app/globals.css` - Minimal styling
- `app/api/sales/route.js` - Proxy for GET/POST sales
- `app/api/sales/[id]/evaluate/route.js` - Proxy for evaluation endpoint

