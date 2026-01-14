export type OrgType = "TOUR_OPERATOR" | "VEHICLE_COMPANY";

export type UserRole =
  | "PLATFORM_ADMIN"
  | "OPERATOR_ADMIN"
  | "OPERATOR_AGENT"
  | "COMPANY_ADMIN"
  | "DISPATCHER";

export type VehicleType = "SEDAN" | "SUV" | "VAN" | "MINIBUS" | "BUS";

export type TransportType = "SIC" | "PRIVATE" | "MINIBUS" | "VAN" | "BUS";

export type TripType = "ARRIVAL" | "DEPARTURE" | "TRANSFER";

export type ImportStatus = "PENDING" | "MAPPED" | "CONFIRMED" | "FAILED";

export type BookingStatus =
  | "REQUESTED"
  | "APPROVED"
  | "NEEDS_ALLOCATION"
  | "ALLOCATED"
  | "ACCEPTED"
  | "DECLINED"
  | "EN_ROUTE"
  | "PICKED_UP"
  | "COMPLETED"
  | "CANCELED";

export type CompanyResponse = "PENDING" | "ACCEPTED" | "DECLINED";

