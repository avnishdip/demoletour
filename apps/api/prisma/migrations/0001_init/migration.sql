-- Minimal v1 schema for demo (generated manually; align with prisma/schema.prisma)

CREATE TYPE "OrgType" AS ENUM ('TOUR_OPERATOR', 'VEHICLE_COMPANY');
CREATE TYPE "BookingStatus" AS ENUM ('REQUESTED','APPROVED','NEEDS_ALLOCATION','ALLOCATED','ACCEPTED','EN_ROUTE','PICKED_UP','COMPLETED','CANCELED');
CREATE TYPE "CompanyResponse" AS ENUM ('PENDING','ACCEPTED','DECLINED');
CREATE TYPE "VehicleType" AS ENUM ('SEDAN','SUV','VAN','MINIBUS','BUS');
CREATE TYPE "ActorType" AS ENUM ('SYSTEM','USER','ADMIN');

CREATE TABLE "Organization" (
  "id" TEXT PRIMARY KEY,
  "type" "OrgType" NOT NULL,
  "name" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE "Location" (
  "id" TEXT PRIMARY KEY,
  "label" TEXT NOT NULL,
  "placeId" TEXT,
  "lat" DOUBLE PRECISION,
  "lng" DOUBLE PRECISION,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE "Booking" (
  "id" TEXT PRIMARY KEY,
  "status" "BookingStatus" NOT NULL,
  "pickupAt" TIMESTAMPTZ NOT NULL,
  "passengers" INTEGER NOT NULL,
  "vehicleTypeRequested" "VehicleType" NOT NULL,
  "luggageNotes" TEXT,
  "flightNumber" TEXT,
  "notes" TEXT,
  "operatorOrgId" TEXT NOT NULL REFERENCES "Organization"("id") ON DELETE RESTRICT,
  "pickupLocationId" TEXT NOT NULL REFERENCES "Location"("id") ON DELETE RESTRICT,
  "dropoffLocationId" TEXT NOT NULL REFERENCES "Location"("id") ON DELETE RESTRICT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX "Booking_operatorOrgId_createdAt_idx" ON "Booking" ("operatorOrgId","createdAt");

CREATE TABLE "BookingAssignment" (
  "id" TEXT PRIMARY KEY,
  "bookingId" TEXT NOT NULL REFERENCES "Booking"("id") ON DELETE CASCADE,
  "companyOrgId" TEXT NOT NULL REFERENCES "Organization"("id") ON DELETE RESTRICT,
  "vehicleId" TEXT,
  "companyResponse" "CompanyResponse" NOT NULL DEFAULT 'PENDING',
  "declineReason" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "respondedAt" TIMESTAMPTZ
);

CREATE INDEX "BookingAssignment_companyOrgId_idx" ON "BookingAssignment" ("companyOrgId");
CREATE INDEX "BookingAssignment_bookingId_idx" ON "BookingAssignment" ("bookingId");

CREATE TABLE "BookingStatusEvent" (
  "id" TEXT PRIMARY KEY,
  "bookingId" TEXT NOT NULL REFERENCES "Booking"("id") ON DELETE CASCADE,
  "fromStatus" "BookingStatus",
  "toStatus" "BookingStatus" NOT NULL,
  "actorType" "ActorType" NOT NULL,
  "reason" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX "BookingStatusEvent_bookingId_createdAt_idx" ON "BookingStatusEvent" ("bookingId","createdAt");

CREATE TABLE "Vehicle" (
  "id" TEXT PRIMARY KEY,
  "companyOrgId" TEXT NOT NULL REFERENCES "Organization"("id") ON DELETE RESTRICT,
  "type" "VehicleType" NOT NULL,
  "seats" INTEGER NOT NULL,
  "luggageCapacity" INTEGER,
  "plateNo" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX "Vehicle_companyOrgId_idx" ON "Vehicle" ("companyOrgId");
