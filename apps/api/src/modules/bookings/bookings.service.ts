import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { BookingStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { RealtimeService } from "../realtime/realtime.service";
import type { DevUser } from "../auth/dev-auth.guard";
import {
  ApproveBookingDto,
  AssignBookingDto,
  CreateBookingDto,
  RespondAssignmentDto,
  UpdateBookingStatusDto,
} from "./dto";

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeService,
  ) {}

  async create(user: DevUser | undefined, dto: CreateBookingDto) {
    if (!user) throw new ForbiddenException("Missing user context");
    if (user.orgType !== "TOUR_OPERATOR" || !user.orgId) throw new ForbiddenException("Operator org required");

    // Create locations first
    const pickupLocation = await this.prisma.location.create({
      data: { label: dto.pickupLabel, placeId: dto.pickupPlaceId },
    });

    const dropoffLocation = await this.prisma.location.create({
      data: { label: dto.dropoffLabel, placeId: dto.dropoffPlaceId },
    });

    const booking = await this.prisma.booking.create({
      data: {
        operatorOrgId: user.orgId,
        status: "REQUESTED",
        pickupAt: new Date(dto.pickupAt),
        passengers: dto.passengers,
        vehicleTypeRequested: dto.vehicleTypeRequested,
        luggageNotes: dto.luggageNotes,
        flightNumber: dto.flightNumber,
        notes: dto.notes,
        pickupLocationId: pickupLocation.id,
        dropoffLocationId: dropoffLocation.id,
      },
      include: { pickupLocation: true, dropoffLocation: true, assignments: true },
    });

    await this.prisma.bookingStatusEvent.create({
      data: {
        bookingId: booking.id,
        fromStatus: null,
        toStatus: "REQUESTED",
        actorType: "SYSTEM",
      },
    });

    this.realtime.emitToBooking(booking.id, "booking.updated", booking);
    return booking;
  }

  async list(user: DevUser | undefined, params: { status?: string }) {
    if (!user) throw new ForbiddenException("Missing user context");
    const where: Prisma.BookingWhereInput = params.status ? { status: params.status as BookingStatus } : {};
    if (!user.roles.includes("PLATFORM_ADMIN")) {
      if (user.orgType === "TOUR_OPERATOR" && user.orgId) where.operatorOrgId = user.orgId;
      if (user.orgType === "VEHICLE_COMPANY" && user.orgId) {
        where.assignments = { some: { companyOrgId: user.orgId } };
      }
    }
    return this.prisma.booking.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { pickupLocation: true, dropoffLocation: true, assignments: true },
    });
  }

  async get(user: DevUser | undefined, id: string) {
    if (!user) throw new ForbiddenException("Missing user context");
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        pickupLocation: true,
        dropoffLocation: true,
        assignments: true,
        statusEvents: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!booking) throw new NotFoundException("Booking not found");
    if (!this.canAccessBooking(user, booking)) throw new ForbiddenException("Not allowed");
    return booking;
  }

  async approve(user: DevUser | undefined, id: string, dto: ApproveBookingDto) {
    if (!user?.roles.includes("PLATFORM_ADMIN")) throw new ForbiddenException("Admin only");
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException("Booking not found");
    if (booking.status !== "REQUESTED") throw new BadRequestException("Only REQUESTED bookings can be approved");

    const updated = await this.transition(booking.id, booking.status, "APPROVED", dto.reason);
    return updated;
  }

  async assign(user: DevUser | undefined, id: string, dto: AssignBookingDto) {
    if (!user?.roles.includes("PLATFORM_ADMIN")) throw new ForbiddenException("Admin only");
    const booking = await this.prisma.booking.findUnique({ where: { id }, include: { assignments: true } });
    if (!booking) throw new NotFoundException("Booking not found");
    if (!["APPROVED", "NEEDS_ALLOCATION"].includes(booking.status)) {
      throw new BadRequestException("Booking must be APPROVED/NEEDS_ALLOCATION before assignment");
    }

    await this.prisma.bookingAssignment.create({
      data: {
        bookingId: booking.id,
        companyOrgId: dto.companyOrgId,
        vehicleId: dto.vehicleId ?? null,
        companyResponse: "PENDING",
      },
    });

    const updated = await this.transition(booking.id, booking.status, "ALLOCATED", "allocated");
    this.realtime.emitToOrg(dto.companyOrgId, "company.assignment.created", { bookingId: booking.id });
    return updated;
  }

  async respond(user: DevUser | undefined, id: string, dto: RespondAssignmentDto) {
    if (!user || user.orgType !== "VEHICLE_COMPANY" || !user.orgId) throw new ForbiddenException("Company org required");
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { assignments: { orderBy: { createdAt: "desc" }, take: 1 } },
    });
    if (!booking) throw new NotFoundException("Booking not found");
    const assignment = booking.assignments[0];
    if (!assignment) throw new BadRequestException("No assignment to respond to");
    if (assignment.companyOrgId !== user.orgId) throw new ForbiddenException("Not your assignment");
    if (assignment.companyResponse !== "PENDING") throw new BadRequestException("Assignment already responded to");

    if (dto.response === "DECLINE") {
      await this.prisma.bookingAssignment.update({
        where: { id: assignment.id },
        data: { companyResponse: "DECLINED", declineReason: dto.reason ?? null, respondedAt: new Date() },
      });
      return this.transition(booking.id, booking.status, "NEEDS_ALLOCATION", dto.reason ?? "declined");
    }

    await this.prisma.bookingAssignment.update({
      where: { id: assignment.id },
      data: { companyResponse: "ACCEPTED", respondedAt: new Date() },
    });
    return this.transition(booking.id, booking.status, "ACCEPTED", "accepted");
  }

  async updateStatus(user: DevUser | undefined, id: string, dto: UpdateBookingStatusDto) {
    if (!user) throw new ForbiddenException("Missing user context");
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException("Booking not found");
    if (!user.roles.includes("PLATFORM_ADMIN")) {
      if (user.orgType !== "VEHICLE_COMPANY" || !user.orgId) throw new ForbiddenException("Company org required");
      const assignment = await this.prisma.bookingAssignment.findFirst({
        where: { bookingId: booking.id, companyOrgId: user.orgId },
        orderBy: { createdAt: "desc" },
      });
      if (!assignment) throw new ForbiddenException("Not your booking");
    }

    const next = dto.status as BookingStatus;
    const allowed: Record<BookingStatus, BookingStatus[]> = {
      REQUESTED: ["APPROVED", "CANCELED"],
      APPROVED: ["ALLOCATED", "CANCELED", "NEEDS_ALLOCATION"],
      NEEDS_ALLOCATION: ["ALLOCATED", "CANCELED"],
      ALLOCATED: ["ACCEPTED", "NEEDS_ALLOCATION", "CANCELED"],
      ACCEPTED: ["EN_ROUTE", "CANCELED"],
      EN_ROUTE: ["PICKED_UP", "CANCELED"],
      PICKED_UP: ["COMPLETED", "CANCELED"],
      COMPLETED: [],
      CANCELED: [],
    };
    if (!allowed[booking.status].includes(next)) throw new ForbiddenException("Invalid status transition");

    return this.transition(booking.id, booking.status, next, dto.reason);
  }

  private async transition(bookingId: string, from: BookingStatus, to: BookingStatus, reason?: string) {
    const [updated] = await this.prisma.$transaction([
      this.prisma.booking.update({ where: { id: bookingId }, data: { status: to } }),
      this.prisma.bookingStatusEvent.create({
        data: {
          bookingId,
          fromStatus: from,
          toStatus: to,
          actorType: "SYSTEM",
          reason: reason ?? null,
        },
      }),
    ]);

    const hydrated = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { pickupLocation: true, dropoffLocation: true, assignments: true },
    });
    this.realtime.emitToBooking(bookingId, "booking.updated", hydrated);
    return hydrated;
  }

  private canAccessBooking(
    user: DevUser,
    booking: { operatorOrgId: string; assignments?: Array<{ companyOrgId: string }> },
  ) {
    if (user.roles.includes("PLATFORM_ADMIN")) return true;
    if (user.orgType === "TOUR_OPERATOR" && user.orgId) return booking.operatorOrgId === user.orgId;
    if (user.orgType === "VEHICLE_COMPANY" && user.orgId) {
      return (booking.assignments ?? []).some((a) => a.companyOrgId === user.orgId);
    }
    return false;
  }
}
