# Task Feedback Board

A Trello-style kanban board with Linear-inspired dark UI.

**Stack:** Next.js + TypeScript + Tailwind · Django REST Framework · PostgreSQL (local)

---

## First-time setup

### 1. Prerequisites

- Python 3.11+
- Node.js 20+
- PostgreSQL 16 running locally

```bash
# macOS (Homebrew)
brew install postgresql@16
brew services start postgresql@16
```

### 2. Database

Create the database once:

```bash
createdb taskboard
```

### 3. Environment file

From the project root:

```bash
cp .env.example .env
```

Edit `.env` only if your PostgreSQL username or password differs from the defaults.

### 4. Backend setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_board
```

### 5. Frontend setup

```bash
cd frontend
npm install
```

---

## How to run (every time)

Use **two terminals** — backend first, then frontend.

### Terminal 1 — Backend (Django API)

```bash
cd backend
source .venv/bin/activate        # Windows: .venv\Scripts\activate
python manage.py runserver
```

- API base URL: `http://localhost:8000/api/`
- Board endpoint: `http://localhost:8000/api/board/`

Leave this terminal running.

### Terminal 2 — Frontend (Next.js)

```bash
cd frontend
npm run dev
```

- App URL: `http://localhost:3000`

Open `http://localhost:3000` in your browser.

---

## Quick check

| Service  | URL                              | Expected result        |
|----------|----------------------------------|------------------------|
| Backend  | http://localhost:8000/api/board/ | JSON board data        |
| Frontend | http://localhost:3000            | Kanban board UI        |

If the frontend shows a connection error, make sure the backend is running on port 8000.

### Troubleshooting

**"Module not found: @dnd-kit/..."** — install frontend dependencies:

```bash
cd frontend
npm install
```

Then restart `npm run dev`.

**Board fails to load / CORS errors** — the frontend may be on port 3001 if 3000 is busy. Restart the Django server after pulling latest changes (CORS allows any `localhost` port in dev). Check the API directly:

```bash
curl http://localhost:8000/api/board/
```

**Frontend env** — API URL is set in `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

Restart `npm run dev` after changing this file.

---

## Features

- Kanban columns: Backlog, In Progress, Review, Done
- Create, edit, and delete cards
- Drag-and-drop between columns
- Feedback comments on each card
- Linear dark theme (see `linear.app-DESIGN.md`)

## API endpoints

| Method   | Endpoint                    | Purpose                    |
|----------|-----------------------------|----------------------------|
| GET      | `/api/board/`               | Board with columns & cards |
| POST     | `/api/cards/`               | Create a card              |
| PATCH    | `/api/cards/{id}/`          | Update a card              |
| DELETE   | `/api/cards/{id}/`          | Delete a card              |
| GET/POST | `/api/cards/{id}/comments/` | List / add feedback        |

## Security note

There is no authentication. Do not expose the API publicly without adding auth first.

## Project docs

- Spec: `specs/001-task-feedback-board/spec.md`
- Plan: `specs/001-task-feedback-board/plan.md`
- Design: `linear.app-DESIGN.md`
