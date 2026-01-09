# Architecture (v1 demo)

## Scope
This repo is a demo implementation of a transportation booking middleman service:
- Tour Operators create booking requests
- Platform Admin approves and allocates requests to Vehicle Companies
- Vehicle Companies accept assignments, manage fleet, and update trip status

## Components
- `apps/web` (Next.js): role-based dashboards for Operator/Admin/Company
- `apps/mobile` (Expo RN): operator quick booking (minimal)
- `apps/api` (NestJS): REST API + Swagger + Socket.IO realtime
- `Postgres` (via `infra/docker-compose.yml`): source of truth
- `Redis` (future v1.1): queues, caching, rate limiting (wired later)

## Realtime model
- Socket.IO endpoint: `ws` path on the API (`/ws`)
- Rooms:
  - `org:{orgId}` for org-scoped feeds (e.g., “new assignments”)
  - `booking:{bookingId}` for per-booking live updates

## Auth (demo)
Investor demo uses header-based dev auth:
- `x-dev-user-id`
- `x-dev-org-id`
- `x-dev-org-type`
- `x-dev-roles`

Production replaces this with Auth0/Cognito JWT validation + RBAC/ABAC enforced server-side.

## Booking lifecycle (demo)
`REQUESTED → APPROVED → ALLOCATED → ACCEPTED → EN_ROUTE → PICKED_UP → COMPLETED`
with `NEEDS_ALLOCATION` and `CANCELED` for exceptions.

