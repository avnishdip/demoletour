# Dashboard Redesign & Flight Log Import — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign all dashboards with clean UI and add flight log import for day-by-day operations.

**Architecture:** Shared layout components, role-based dashboards, modular file import with column mapping, real-time updates via Socket.IO.

**Tech Stack:** Next.js 14, Tailwind CSS, NestJS, Prisma, Socket.IO

---

## Task 1: Shared Layout & UI Components

**Files:**
- Create: `apps/web/src/components/layout/sidebar.tsx`
- Create: `apps/web/src/components/layout/app-layout.tsx`
- Create: `apps/web/src/components/ui/stats-card.tsx`
- Create: `apps/web/src/components/ui/status-badge.tsx`
- Create: `apps/web/src/components/ui/date-picker.tsx`
- Create: `apps/web/src/components/ui/data-table.tsx`
- Create: `apps/web/src/components/ui/modal.tsx`

**Steps:**
1. Create sidebar component with collapsible menu, role-based items
2. Create app-layout wrapper that includes sidebar + main content area
3. Create stats-card component (number + label)
4. Create status-badge component with subtle colors
5. Create date-picker for day selection
6. Create reusable data-table component
7. Create modal/drawer component for forms
8. Commit: `feat(web): add shared layout and UI components`

---

## Task 2: Database Schema Updates

**Files:**
- Modify: `apps/api/prisma/schema.prisma`
- Create: `apps/api/prisma/migrations/XXXX_flight_log_import/`

**Steps:**
1. Add TransportType enum (SIC, PRIVATE, MINIBUS, VAN, BUS)
2. Add FlightLogImport model (id, filename, uploadedAt, orgId, columnMapping, status)
3. Add FlightLogEntry model (id, importId, flightNumber, time, passenger, destination, type, bookingId)
4. Update Booking model: add transportType, groupId, flightNumber fields
5. Run: `npm run db:migrate --workspace @ltm/api`
6. Run: `npm run prisma:generate --workspace @ltm/api`
7. Commit: `feat(api): add flight log import schema`

---

## Task 3: Flight Log Import API

**Files:**
- Create: `apps/api/src/modules/imports/imports.module.ts`
- Create: `apps/api/src/modules/imports/imports.controller.ts`
- Create: `apps/api/src/modules/imports/imports.service.ts`
- Create: `apps/api/src/modules/imports/dto.ts`
- Modify: `apps/api/src/modules/app/app.module.ts`

**Steps:**
1. Create imports module structure
2. Add POST /imports/upload endpoint (multipart file)
3. Add POST /imports/:id/map endpoint (save column mapping)
4. Add POST /imports/:id/confirm endpoint (create entries)
5. Add GET /imports endpoint (list imports)
6. Add GET /imports/:id endpoint (get import with entries)
7. Implement Excel/CSV parsing (use xlsx or csv-parser library)
8. Register module in app.module.ts
9. Commit: `feat(api): add flight log import endpoints`

---

## Task 4: Admin Dashboard Redesign

**Files:**
- Modify: `apps/web/src/app/admin/layout.tsx` (create if missing)
- Modify: `apps/web/src/app/admin/page.tsx` (create dashboard home)
- Modify: `apps/web/src/app/admin/bookings/page.tsx`
- Create: `apps/web/src/app/admin/imports/page.tsx`
- Create: `apps/web/src/app/admin/imports/[id]/page.tsx`
- Create: `apps/web/src/components/admin/column-mapper.tsx`
- Create: `apps/web/src/components/admin/import-preview.tsx`

**Steps:**
1. Create admin layout with sidebar (Dashboard, Imports, Bookings, Companies)
2. Create admin dashboard home with stats cards
3. Create imports page with upload dropzone
4. Create column mapper component
5. Create import preview table
6. Create import detail page with confirm flow
7. Redesign bookings page with clean table, transport type selector
8. Add grouping suggestion UI
9. Commit: `feat(web): redesign admin dashboard with imports`

---

## Task 5: Operator Dashboard Redesign

**Files:**
- Create: `apps/web/src/app/operator/layout.tsx`
- Modify: `apps/web/src/app/operator/page.tsx`
- Modify: `apps/web/src/app/operator/bookings/page.tsx`
- Modify: `apps/web/src/app/operator/new/page.tsx`

**Steps:**
1. Create operator layout with sidebar (Dashboard, New Booking, My Bookings)
2. Create dashboard home with stats cards
3. Redesign bookings page with timeline view grouped by day
4. Redesign new booking form (clean modal style)
5. Add real-time status indicators
6. Commit: `feat(web): redesign operator dashboard`

---

## Task 6: Company Dashboard Redesign

**Files:**
- Create: `apps/web/src/app/company/layout.tsx`
- Modify: `apps/web/src/app/company/page.tsx`
- Modify: `apps/web/src/app/company/bookings/page.tsx`
- Modify: `apps/web/src/app/company/fleet/page.tsx`

**Steps:**
1. Create company layout with sidebar (Dashboard, Assignments, Fleet)
2. Create dashboard home with stats cards
3. Redesign bookings as assignments view (New / Active / Completed sections)
4. Add driver selector dropdown
5. Add one-click status buttons (En Route, Picked Up, Complete)
6. Redesign fleet page with clean table
7. Commit: `feat(web): redesign company dashboard`

---

## Task 7: Update Booking API for Transport Types

**Files:**
- Modify: `apps/api/src/modules/bookings/bookings.service.ts`
- Modify: `apps/api/src/modules/bookings/bookings.controller.ts`
- Modify: `apps/api/src/modules/bookings/dto.ts`

**Steps:**
1. Update CreateBookingDto to include transportType, flightNumber
2. Add endpoint: POST /bookings/:id/transport-type (assign type)
3. Add endpoint: POST /bookings/group (create SIC group)
4. Update booking queries to include new fields
5. Commit: `feat(api): add transport type and grouping to bookings`

---

## Task 8: Seed Data Update

**Files:**
- Modify: `apps/api/prisma/seed.ts`

**Steps:**
1. Add sample flight log import
2. Add sample entries with various transport types
3. Add grouped SIC bookings example
4. Run: `npm run db:seed --workspace @ltm/api`
5. Commit: `chore(api): update seed data with flight logs`

---

## Task 9: Testing & Polish

**Steps:**
1. Test full import flow: upload → map → preview → confirm
2. Test all three dashboards with new layout
3. Test real-time updates across roles
4. Test SIC grouping workflow
5. Fix any UI/UX issues
6. Commit: `fix(web): polish dashboard interactions`

---

## Dependencies to Install

**API:**
```bash
npm install xlsx --workspace @ltm/api
```

**Web:**
```bash
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-select clsx --workspace @ltm/web
npm install react-dropzone --workspace @ltm/web
npm install date-fns --workspace @ltm/web
```

---

## Execution Order

1. Task 1 (UI components) — foundation
2. Task 2 (schema) — database ready
3. Task 3 (import API) — backend ready
4. Task 4 (admin) — most complex, uses everything
5. Task 5 (operator) — simpler redesign
6. Task 6 (company) — simpler redesign
7. Task 7 (booking API updates)
8. Task 8 (seed data)
9. Task 9 (testing)
