# Le Tour Moris — Transportation Booking Platform (v1 demo)

Investor demo starter repo for a middleman platform that connects:
- Tour Operators (request bookings)
- Platform Admin (approve + allocate)
- Vehicle Companies (manage fleet/availability + fulfill trips)

## Repo structure
- `apps/api` — NestJS REST API + Socket.IO + Prisma
- `apps/web` — Next.js web dashboards (Operator/Admin/Company)
- `apps/mobile` — Expo React Native operator quick booking (minimal)
- `packages/shared` — Shared types/constants
- `infra/docker-compose.yml` — Postgres + Redis for local dev

## Local dev (recommended)
1) Start dependencies:
```bash
docker compose -f infra/docker-compose.yml up -d
```

2) Configure env:
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

3) Install deps (requires network):
```bash
npm install
```

4) Init DB (first time):
```bash
npm run db:migrate --workspace @ltm/api
npm run db:seed --workspace @ltm/api
```

5) Run:
```bash
npm run dev:api
npm run dev:web
```

Default dev auth is header-based (see `apps/api/.env.example`).

## Next steps (post-demo)
- Replace dev auth with Auth0/Cognito JWT validation + RBAC/ABAC policies
- Auto-allocation rules, pricing, payments, and richer availability modeling
- Trip tracking, driver assignment, and operational analytics

