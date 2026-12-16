# CricArena — Live Local Cricket Platform

Unified full-stack cricket tournament management, live ball-by-ball scoring console, and public live score web application.

## Structure
- `frontend/` — Unified Vite + React 19 + Tailwind CSS v4 + TypeScript application:
  - Public User App (`/`, `/matches`, `/matches/:id`, `/tournaments`, `/teams`, `/players/:id`, `/stats`, `/settings`, `/signin`)
  - Admin & Scorer Console (`/admin/login`, `/admin/dashboard`, `/admin/tournaments`, `/admin/teams`, `/admin/players`, `/admin/schedule/:id`, `/admin/matches/:id/scoring`, `/admin/users`, `/admin/settings`)
- `backend/` — Express + TypeScript + Prisma (SQLite) + Server-Sent Events (`/api/stream`):
  - Modular `config/`, `routes/`, `services/`, `utils/`, `middleware/`, and `prisma/`

## Getting Started

1. **Backend setup**:
   ```bash
   cd backend
   npm install
   npx prisma migrate dev
   npm run dev
   ```
   Backend runs on `http://localhost:4000`. Default seeded Admin account:
   - **Email**: `arjun.mehta@cricarena.local`
   - **Password**: `admin123`

2. **Frontend setup**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Frontend runs on `http://localhost:3000` (with `/api/*` proxied to `http://localhost:4000`).

3. **Production Build & Single-Origin Start**:
   ```bash
   npm run build
   npm start
   ```
   In production, `backend` serves `frontend/dist` directly on `http://localhost:4000` with SPA fallback for `/` and `/admin/*`.

4. **Tests & Type Checks**:
   ```bash
   npm run lint
   npm test
   ```
