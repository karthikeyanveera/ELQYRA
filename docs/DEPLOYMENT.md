# ELQYRA Setup & Deployment Guide

## Local Development (Zero External DB Setup)
1. Copy environment config:
   `cp .env.example .env` and `cp .env.example apps/api/.env`
2. Install dependencies:
   `npm install`
3. Build shared package & generate Prisma client:
   `npm --workspace=packages/shared run build && npm run db:generate`
4. Start local PostgreSQL (PGlite TCP server) in terminal 1:
   `npm run dev:db`
5. Push schema, apply RLS policies, and seed demo data:
   `npm --workspace=apps/api run db:sync && npm run db:seed`
6. Start API (terminal 2) & Web (terminal 3):
   `npm run dev:api`
   `npm run dev:web`

## Production Docker Compose
```bash
docker compose up -d --build
```
Set `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `GEMINI_API_KEY` in `.env` before deploying to production.
