# Dashboard Redesign & Flight Log Import — Design Document

> **Status:** Approved
> **Date:** 2026-01-14

## Overview

Redesign all three dashboards (Admin, Operator, Company) with clean, minimal UI (Linear/Notion style) and add flight log import functionality for day-by-day operations.

## Business Context

Le Tour Moris receives flight logs (Excel/CSV) from tour operators containing passenger arrivals/departures. Employees review these, assign transport types (SIC, Private, Minibus), and allocate to vehicle companies.

**Transport Types:**
- **SIC (Sit in Coach)** — Shared transport, passengers grouped by destination
- **Private Car** — Individual booking
- **Minibus** — Larger groups

## Design Decisions

### Visual Style
- Clean & minimal (Linear/Notion inspiration)
- Generous whitespace
- Subtle status colors (badges, not loud)
- Clear typography hierarchy

### Layout Structure
- Collapsible sidebar navigation
- Prominent date selector (day-by-day operations)
- Role-specific menu items
- Stats cards at top of each dashboard

### Role Sidebar Menus

| Admin | Operator | Company |
|-------|----------|---------|
| Dashboard | Dashboard | Dashboard |
| Imports | New Booking | Assignments |
| All Bookings | My Bookings | Fleet |
| Companies | — | — |

---

## Admin Dashboard

### Home View
- Stats: Arrivals / Departures / Pending counts
- Unassigned list with transport type selector dropdown
- Smart grouping suggestions (e.g., "3 passengers to Hotel Lux — group as SIC?")
- Bulk assign capability

### Flight Log Import Flow

**Step 1:** Drag & drop Excel/CSV

**Step 2:** Column mapper (modular)
- Map source columns to system fields
- Save mappings per tour operator for reuse
- Handle any format: arrivals only, departures only, mixed, separate files

**Step 3:** Preview & confirm
- Show parsed rows
- Flag duplicates/conflicts
- Import history tracking

### Column Mapping Fields
- Flight Number
- Arrival/Departure Time
- Passenger Name
- Passenger Count
- Destination (Hotel)
- Type (Arrival/Departure)

---

## Operator Dashboard

### Home View
- Stats: Pending / In Progress / Completed
- Timeline view grouped by day
- Real-time status updates via WebSocket
- Click row for full details

### New Booking Form
- Type selector: Arrival / Departure
- Flight number
- Date/Time picker
- Pickup/Dropoff location dropdowns
- Passenger count
- Vehicle type preference
- Optional notes

---

## Company Dashboard

### Home View
- Stats: New / Active / Done Today
- Sections: New Assignments / Active Trips / Completed
- Driver assignment dropdown before accepting
- One-click status updates: Accept → En Route → Picked Up → Complete

### Fleet Management
- Vehicle list with status indicators
- Add/edit vehicles
- Track: plate, type, seats, availability

---

## SIC Grouping (Phase 1 → Phase 2)

**Phase 1 (Now):** Manual grouping
- Admin drags passengers into groups
- Clear visibility of hotel destinations

**Phase 2 (Future):** Auto-suggest
- Group by same hotel
- Similar arrival times (30-60 min window)
- Capacity optimization

---

## Data Model Changes Needed

### New: FlightLogImport
- id, filename, uploadedAt, uploadedBy
- tourOperatorOrgId
- columnMapping (JSON)
- rowCount, status

### New: FlightLogEntry
- id, importId
- flightNumber, scheduledTime
- passengerName, passengerCount
- destination, type (ARRIVAL/DEPARTURE)
- bookingId (nullable — linked after assignment)

### Update: Booking
- Add: transportType (SIC, PRIVATE, MINIBUS, etc.)
- Add: groupId (for SIC grouping)
- Add: flightNumber

---

## UI Components Needed

### Shared
- Sidebar layout component
- Date picker (day selector)
- Stats card
- Status badge
- Data table with actions
- Modal/drawer for forms
- Drag & drop file upload

### Admin-specific
- Column mapper UI
- Import preview table
- Grouping interface

### Company-specific
- Driver selector dropdown
- Trip status stepper

---

## Implementation Order

1. Shared layout & components
2. Admin dashboard redesign
3. Flight log import (upload + parse + map)
4. Operator dashboard redesign
5. Company dashboard redesign
6. Real-time updates integration
7. SIC grouping UI
