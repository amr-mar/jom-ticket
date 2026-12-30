# Ticket Desk

A small shared ticket board built with React, FastAPI, and Supabase. Signed-in users can create, view, update, and delete support tickets.

## What it includes

- Supabase email/password sign-up and sign-in
- A shared ticket board with status counts, search, and status filtering
- Ticket fields for subject, requester, category, priority, status, and description
- FastAPI endpoints that require a valid Supabase access token
- Supabase Postgres storage

## Requirements

- Python 3.11 or newer
- Node.js 20 or newer
- A Supabase project

## Supabase setup

1. Create a Supabase project.
2. In **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql) once.
3. In **Authentication → Providers**, enable Email.
4. In **Authentication → URL Configuration**, set the Site URL to your local URL while developing (`http://localhost:6200`). Add the eventual `https://YOUR-PROJECT.pages.dev` address to Redirect URLs after deploying.
5. Copy the project URL, the publishable/anon key, the service role key, and the Postgres connection string. Use the session pooler connection string if connecting from a network that cannot reach the database directly.

Keep the service role key and database URL in the backend only. Never put either in a `VITE_*` variable or commit `.env` files.

## Run locally

In PowerShell, open one terminal for the backend:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Fill in `backend/.env`, then start FastAPI:

```powershell
uvicorn main:app --reload --port 8766
```

In a second terminal, configure and start the frontend:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Fill in `frontend/.env` and open **http://localhost:6200**. The API health check is at **http://127.0.0.1:8766/health** and interactive API docs are at **http://127.0.0.1:8766/docs**.

### Environment variables

`backend/.env`:

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key; backend only |
| `SUPABASE_DB_URL` | Supabase Postgres connection string |
| `FRONTEND_ORIGIN` | Allowed frontend origins, comma-separated; local development defaults to `http://localhost:6200` |

`frontend/.env`:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase publishable/anon key |
| `VITE_API_URL` | FastAPI base URL; local default is `http://127.0.0.1:8766` |

## API

All `/tickets` routes require `Authorization: Bearer <supabase-access-token>`.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/health` | API health |
| `GET` | `/tickets` | List tickets, newest first |
| `GET` | `/tickets/{id}` | Get one ticket |
| `POST` | `/tickets` | Create a ticket |
| `PUT` | `/tickets/{id}` | Replace ticket fields |
| `DELETE` | `/tickets/{id}` | Delete a ticket |

## Deploy

Push the project to a GitHub repository, then connect that repository to both providers.

### Render API

- Service type: **Web Service**, runtime **Python**
- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_DB_URL` in Render’s environment settings.
- Set `FRONTEND_ORIGIN` to `http://localhost:6200,https://YOUR-PROJECT.pages.dev`.
- After deployment, verify `https://YOUR-API.onrender.com/health`.

### Cloudflare Pages frontend

- Framework preset: **React (Vite)**
- Root directory: `frontend`
- Build command: `npm run build`
- Build output directory: `dist`
- Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_URL` as production build variables. `VITE_API_URL` should be the Render API base URL without a trailing slash.
- Add the Pages production URL to Supabase Auth’s Site URL and Redirect URLs, and to Render’s `FRONTEND_ORIGIN`.

The first request to a sleeping Render free service may take a little time. Open its `/health` URL before the presentation to wake it up.
