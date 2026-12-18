# ELQYRA Platform Architecture

**Tagline:** `LEARN. BUILD. COMPETE. GET PLACED.`

## 1. Monorepo Structure
- `packages/shared`: Shared RBAC matrix (`9` roles, `29` granular permissions), Zod validation schemas, and LMS/coding constants.
- `apps/api`: Node.js + Express + TypeScript + Prisma ORM + PostgreSQL + Socket.IO + Redis/TTL cache + Gemini AI service.
- `apps/web`: React + TypeScript + Vite + Tailwind CSS + TanStack Query + React Hook Form + Recharts + Framer Motion.
- `docker-compose.yml`: PostgreSQL 16, Redis 7, MinIO S3 storage, API, and Nginx-served Web frontend.

## 2. Multi-Tenant Isolation
- Every college is modeled as an independent `Tenant` with its own `Department`s, `AcademicYear`s, `Subscription`, branding, feature flags, and users.
- Backend routes enforce RBAC (`requireRoles`, `requirePermission`) and tenant scoping (`enforceTenantScope`).
- PostgreSQL Row Level Security (`apps/api/prisma/rls_policies.sql`) provides defense-in-depth using session variables (`app.current_tenant_id`, `app.current_role`) via `withTenantContext`.

## 3. Isolated Code Execution
- Student code is never evaluated in the main Express server context.
- JavaScript executes inside a restricted `node:vm` sandbox (`codeGeneration` disabled, strict timeout, no `process`/`fs`/network globals).
- Python executes via `python -I` isolated subprocess with stripped environment variables and strict timeouts.
