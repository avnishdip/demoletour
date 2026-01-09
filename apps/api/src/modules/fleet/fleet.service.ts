import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type { DevUser } from "../auth/dev-auth.guard";
import { CreateVehicleDto } from "./fleet.dto";

@Injectable()
export class FleetService {
  constructor(private readonly prisma: PrismaService) {}

  listVehicles(user: DevUser | undefined) {
    if (!user) throw new ForbiddenException("Missing user context");
    if (user.roles.includes("PLATFORM_ADMIN")) {
      return this.prisma.vehicle.findMany({ orderBy: { createdAt: "desc" } });
    }
    if (user.orgType !== "VEHICLE_COMPANY" || !user.orgId) throw new ForbiddenException("Company org required");
    return this.prisma.vehicle.findMany({ where: { companyOrgId: user.orgId }, orderBy: { createdAt: "desc" } });
  }

  createVehicle(user: DevUser | undefined, dto: CreateVehicleDto) {
    if (!user) throw new ForbiddenException("Missing user context");
    if (user.roles.includes("PLATFORM_ADMIN")) {
      if (!dto.companyOrgId) throw new ForbiddenException("companyOrgId required for admin create");
      return this.prisma.vehicle.create({
        data: {
          companyOrgId: dto.companyOrgId,
          type: dto.type,
          seats: dto.seats,
          luggageCapacity: dto.luggageCapacity ?? null,
          plateNo: dto.plateNo ?? null,
        },
      });
    }
    if (user.orgType !== "VEHICLE_COMPANY" || !user.orgId) throw new ForbiddenException("Company org required");
    return this.prisma.vehicle.create({
      data: {
        companyOrgId: user.orgId,
        type: dto.type,
        seats: dto.seats,
        luggageCapacity: dto.luggageCapacity ?? null,
        plateNo: dto.plateNo ?? null,
      },
    });
  }

  async getVehicle(user: DevUser | undefined, id: string) {
    if (!user) throw new ForbiddenException("Missing user context");
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) throw new NotFoundException("Vehicle not found");
    if (!user.roles.includes("PLATFORM_ADMIN")) {
      if (user.orgType !== "VEHICLE_COMPANY" || !user.orgId) throw new ForbiddenException("Company org required");
      if (vehicle.companyOrgId !== user.orgId) throw new ForbiddenException("Not allowed");
    }
    return vehicle;
  }
}
