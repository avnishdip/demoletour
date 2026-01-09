# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Le Tour Moris is a transportation booking middleman platform connecting:
- **Tour Operators** — create booking requests
- **Platform Admin** — approve and allocate bookings to vehicle companies
- **Vehicle Companies** — accept assignments, manage fleet, fulfill trips

## Development Commands

```bash
# Start local dependencies (Postgres + Redis)
docker compose -f infra/docker-compose.yml up -d

# Install dependencies
npm install

# Database setup
npm run db:migrate --workspace @ltm/api   # Apply Prisma migrations
npm run db:seed --workspace @ltm/api      # Seed demo data

# Run services
npm run dev:api     # API at http://localhost:4000 (Swagger at /docs)
npm run dev:web     # Web at http://localhost:3000
npm run dev:mobile  # Expo mobile app

# Testing
npm run test --workspace @ltm/api   # Run API tests (Jest)

# Linting
npm run lint --workspace @ltm/api
npm run lint --workspace @ltm/web

# Prisma
npm run prisma:generate --workspace @ltm/api  # Regenerate client after schema changes
```

## Architecture

### Monorepo Structure (npm workspaces)
- `apps/api` (@ltm/api) — NestJS REST API + Socket.IO realtime + Prisma ORM
- `apps/web` (@ltm/web) — Next.js 14 dashboards with Tailwind CSS
- `apps/mobile` (@ltm/mobile) — Expo React Native (minimal operator quick-booking)
- `packages/shared` (@ltm/shared) — Shared TypeScript types/constants

### API Module Organization (`apps/api/src/modules/`)
- `app/` — Root module, health endpoint
- `auth/` — Dev auth guard (`x-dev-*` headers), `@CurrentUser()` decorator
- `bookings/` — Core booking CRUD, status transitions, allocation
- `fleet/` — Vehicle management for companies
- `realtime/` — Socket.IO gateway for live updates
- `prisma/` — Prisma service wrapper

### Web App Structure (`apps/web/src/app/`)
Role-based dashboards using Next.js App Router:
- `/login` — Demo identity selector
- `/operator/` — Booking creation and list views
- `/admin/` — Platform-wide booking management, allocation
- `/company/` — Assignment acceptance, fleet management

### Realtime (Socket.IO)
- Endpoint: `/ws` on the API server
- Rooms: `org:{orgId}` for org-scoped feeds, `booking:{bookingId}` for per-booking updates

### Data Model (Prisma)
Key entities in `apps/api/prisma/schema.prisma`:
- `Organization` (TOUR_OPERATOR | VEHICLE_COMPANY)
- `Booking` with status lifecycle
- `BookingAssignment` — links booking to company with response tracking
- `BookingStatusEvent` — audit trail for status changes
- `Vehicle` — company fleet inventory
- `Location` — pickup/dropoff points

### Booking Status Lifecycle
```
REQUESTED → APPROVED → ALLOCATED → ACCEPTED → EN_ROUTE → PICKED_UP → COMPLETED
                    ↘ NEEDS_ALLOCATION (if company declines)
                    ↘ CANCELED
```

## Authentication (Demo Mode)

Demo uses header-based auth — set these headers on API requests:
- `x-dev-user-id`
- `x-dev-org-id`
- `x-dev-org-type` (TOUR_OPERATOR | VEHICLE_COMPANY)
- `x-dev-roles` (PLATFORM_ADMIN | OPERATOR_ADMIN | COMPANY_ADMIN | etc.)

Production will replace this with JWT validation (Auth0/Cognito).

## Conventions

- **TypeScript strict mode** — avoid `any`
- **Conventional Commits** — `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`
- **API DTOs** — defined in `apps/api/src/modules/**/dto.ts`
- **Tests** — `*.spec.ts` files, use Jest + Supertest for API tests
