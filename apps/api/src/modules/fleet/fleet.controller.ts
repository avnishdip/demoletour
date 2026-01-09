import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { DevAuthGuard } from "../auth/dev-auth.guard";
import { CurrentUser } from "../auth/current-user.decorator";
import type { DevUser } from "../auth/dev-auth.guard";
import { CreateVehicleDto } from "./fleet.dto";
import { FleetService } from "./fleet.service";

@ApiTags("fleet")
@UseGuards(DevAuthGuard)
@Controller("/fleet")
export class FleetController {
  constructor(private readonly service: FleetService) {}

  @Get("/vehicles")
  listVehicles(@CurrentUser() user: DevUser | undefined) {
    return this.service.listVehicles(user);
  }

  @Post("/vehicles")
  createVehicle(@CurrentUser() user: DevUser | undefined, @Body() dto: CreateVehicleDto) {
    return this.service.createVehicle(user, dto);
  }

  @Get("/vehicles/:id")
  getVehicle(@CurrentUser() user: DevUser | undefined, @Param("id") id: string) {
    return this.service.getVehicle(user, id);
  }
}
