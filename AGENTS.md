# Repository Guidelines

## Project Structure & Module Organization
- `apps/api/`: NestJS REST API + Swagger (`/docs`) + Socket.IO (`/ws`). Prisma lives in `apps/api/prisma/`.
- `apps/web/`: Next.js dashboards (Operator/Admin/Vehicle Company) under `apps/web/src/app/`.
- `apps/mobile/`: Expo React Native “operator quick booking” (`apps/mobile/App.tsx`).
- `packages/shared/`: Shared TS types/constants for cross-app reuse.
- `infra/`: Local dev dependencies (Postgres/Redis via `infra/docker-compose.yml`).
- `docs/`: Architecture notes and investor demo runbook.

## Build, Test, and Development Commands
- `docker compose -f infra/docker-compose.yml up -d`: Start Postgres + Redis locally.
- `npm install`: Install workspace dependencies (requires network access).
- `npm run dev:api`: Run API on `http://localhost:4000`.
- `npm run dev:web`: Run web app on `http://localhost:3000`.
- `npm run dev:mobile`: Start Expo (mobile).
- `npm run db:migrate --workspace @ltm/api`: Apply Prisma migrations to local DB.
- `npm run db:seed --workspace @ltm/api`: Seed demo orgs/vehicles.

## Coding Style & Naming Conventions
- Language: TypeScript everywhere; prefer strict typing over `any`.
- Formatting: 2-space indentation; keep imports sorted and minimal.
- Naming: `PascalCase` for React components/classes, `camelCase` for variables/functions, `SCREAMING_SNAKE_CASE` for env vars.
- API routes: resource-based (`/bookings/:id/status`), DTOs in `apps/api/src/modules/**/dto.ts`.

## Testing Guidelines
- API tests use Jest (and may use Supertest). Name tests `*.spec.ts`.
- Run: `npm run test --workspace @ltm/api`.
- Add tests for new business rules (status transitions, tenant scoping) when changing booking logic.

## Commit & Pull Request Guidelines
- Use Conventional Commits (matches current history): `chore:`, `feat:`, `fix:`, `docs:`, `refactor:`.
- PRs should include: a short description, screenshots for dashboard changes, and steps to verify (commands + URLs).

## Security & Configuration Tips
- Do not commit secrets; use `apps/api/.env.example` and `apps/web/.env.example`.
- Demo auth is header-based (`x-dev-*`) and must be replaced with Auth0/Cognito for production.

