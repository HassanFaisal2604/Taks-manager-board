# Next.js API migration (`master` branch)

This branch uses **Next.js Route Handlers + Supabase** (no Django, no Prisma, no Postgres connection strings).

`main` keeps the Django + Next.js split.

## Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project

## Setup

1. Copy API keys into `frontend/.env.local` from **Project Settings → API**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

2. Run migrations in Supabase **SQL Editor** (in order):
   - `supabase/migrations/0001_board_schema.sql`
   - `supabase/migrations/0002_client_id.sql` (skip if `client_id` already exists)

3. Install and run:

```bash
git checkout master
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Each browser gets its **own board** automatically (anonymous id in `localStorage`). No login required. Clearing site data starts a fresh board.

## Run

```bash
cd frontend
npm run dev
```

- App: http://localhost:3000
- API: http://localhost:3000/api/board

## How it works

The app talks to Supabase through the **REST API** using your project URL and publishable key — the same credentials you see in the Supabase dashboard. No direct Postgres connection is needed.

## API routes

| Method | Path | Notes |
|--------|------|-------|
| GET | `/api/board` | Full board payload |
| POST | `/api/columns` | Create status column |
| PATCH | `/api/columns/:id` | Update column |
| POST | `/api/cards` | Create card |
| PATCH | `/api/cards/:id` | Update card (syncs issue) |
| DELETE | `/api/cards/:id` | Delete card |
| GET/POST | `/api/cards/:id/comments` | Feedback |
| POST | `/api/issues` | Create issue + card |
| PATCH | `/api/issues/:id` | Update issue + sync card |

## Switch back to Django stack

```bash
git checkout main
# Run Django on :8000 and set NEXT_PUBLIC_API_URL=http://localhost:8000/api
```
