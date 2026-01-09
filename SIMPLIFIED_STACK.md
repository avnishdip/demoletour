# Le Tour Moris - Simplified Tech Stack Prompt

## Project Overview
**Le Tour Moris** is a booking and fleet management system for Mauritius-based tour operators and vehicle suppliers.

**Current market:** 3 tour operators, 10-15 vehicle suppliers (~50-200 concurrent users)

**Core functionality:**
- Tour operators create ride/tour booking requests
- Vehicle suppliers respond with availability and pricing
- Real-time booking status updates (requested → allocated → completed)
- Admin dashboard for organization management
- Booking history and reporting

---

## Recommended Simplified Tech Stack

### Backend
**Framework:** Express.js (lightweight, minimal overhead)
**Database:** SQLite for development, PostgreSQL for production (same schema)
**ORM:** Drizzle ORM (lightweight alternative to Prisma, < 10KB)
**Validation:** Zod (runtime schema validation)
**Authentication:** JWT tokens, bcrypt for passwords

**Why:** Express handles 1000s of concurrent connections easily. Drizzle provides type safety without Prisma's complexity. SQLite means zero database setup for local development.

### Frontend
**Framework:** React 18 (via Vite, not Next.js)
**Styling:** Tailwind CSS (keep this, it's good)
**State:** TanStack Query (data fetching) + Zustand (global state)
**Build:** Vite (instant dev server, fast builds)

**Why:** Vite cuts build times by 80%. No need for server-side rendering—this is a web app for known users. TanStack Query handles caching automatically.

### Infrastructure
**Server runtime:** Node.js
**Process manager:** PM2 (single line to deploy)
**Reverse proxy:** Nginx (optional, but simple)
**Containerization:** Single Dockerfile (optional, not required for <50MB app)

**Why:** Minimal ops overhead. Single server ($5-10/month VPS) runs this for years.

### Realtime (Optional)
**Option A:** Server-Sent Events (built into Express, no library)
**Option B:** Socket.io (if you need bidirectional messaging)

**Why:** SSE is simpler for notifications. Socket.io adds 50KB+ and complexity you don't need yet.

---

## Project Structure

```
letourmoris/
├── backend/
│   ├── src/
│   │   ├── index.ts           (Express app setup)
│   │   ├── db/
│   │   │   ├── schema.ts       (Drizzle schema - same tables as Prisma)
│   │   │   └── migrations/     (SQL migration files)
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── bookings.ts
│   │   │   ├── vehicles.ts
│   │   │   └── organizations.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts         (JWT verification)
│   │   │   └── errorHandler.ts
│   │   └── utils/
│   │       └── validators.ts   (Zod schemas)
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Bookings.tsx
│   │   │   └── Vehicles.tsx
│   │   ├── components/
│   │   │   └── (reusable components)
│   │   ├── api.ts              (TanStack Query hooks)
│   │   └── App.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

---

## Development Commands

```bash
# Backend
npm run dev:backend    # Start with hot reload
npm run build:backend
npm run migrate        # Run migrations

# Frontend
npm run dev:frontend   # Vite dev server
npm run build:frontend

# Production
npm run start          # Start Express server
```

---

## Estimated Development Time
- **Backend API:** 1-2 weeks (routes, DB, auth)
- **Frontend UI:** 2-3 weeks (pages, forms, real-time updates)
- **Testing & polish:** 1 week
- **Total MVP:** 4-6 weeks vs. 12+ weeks with NestJS/Next.js

---

## Why This Works for Mauritius Market

1. **Single VPS ($5-10/month)** handles all traffic for 5+ years
2. **No containerization overhead** - deploy with `git pull && npm run migrate && npm run build && pm2 restart app`
3. **One developer can maintain** the entire system
4. **Instant feedback loop** - change code, see result in 100ms (Vite)
5. **No ORM ceremony** - Drizzle queries are actual SQL, easier to debug
6. **Zero scaling headaches** until you hit 10K+ concurrent users (not happening soon)

---

## Migration Path from Current Stack

If you want to keep existing work:
1. Keep current Prisma schema as reference
2. Convert to Drizzle ORM (1-2 day task, SQL stays same)
3. Swap NestJS modules → Express routes (1-2 weeks)
4. Replace Next.js with React + Vite (1-2 weeks)
5. Delete 80% of node_modules, drop from ~1GB to ~200MB

**Or:** Start fresh with this stack, port business logic incrementally.

---

## Alternative: Go Even Simpler?

If you want to move *faster*:
- **Framework:** Flask/Django (Python) - incredible developer speed
- **Frontend:** htmx + template rendering - ship 70% faster
- **Database:** SQLite everywhere
- **Deploy:** fly.io (free tier) or Render (free)

This could ship MVP in **2 weeks** instead of 4-6 weeks.

---

## Recommendation

**Use Express + React + Drizzle + Vite.**

It's the sweet spot between:
- ✅ Fast to build (4-6 weeks)
- ✅ Easy to understand & maintain
- ✅ Can scale if needed
- ✅ TypeScript throughout
- ✅ Modern tooling without complexity
