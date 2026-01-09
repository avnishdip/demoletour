# Investor demo runbook (v1)

## Prereqs
- Docker (for Postgres + Redis)
- Node 20+

## Start
1) `docker compose -f infra/docker-compose.yml up -d`
2) `cp apps/api/.env.example apps/api/.env`
3) `cp apps/web/.env.example apps/web/.env.local`
4) `npm install`
5) `npm run db:migrate --workspace @ltm/api`
6) `npm run db:seed --workspace @ltm/api`
7) `npm run dev:api`
8) `npm run dev:web`

API: `http://localhost:4000/health` and Swagger: `http://localhost:4000/docs`
Web: `http://localhost:3000`

## Demo flow
1) Operator: login → create a booking request
2) Admin: login → approve booking → assign “Demo Vehicle Company”
3) Vehicle Company: login → accept booking → set En route → Picked up → Completed
4) Operator: booking status updates live in the list

## Demo identities
From `/login` presets:
- Admin: `PLATFORM_ADMIN`
- Operator: `org_operator_demo`
- Vehicle company: `org_company_demo`

