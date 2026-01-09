import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { DevAuthGuard } from "../auth/dev-auth.guard";
import { CurrentUser } from "../auth/current-user.decorator";
import type { DevUser } from "../auth/dev-auth.guard";
import {
  ApproveBookingDto,
  AssignBookingDto,
  CreateBookingDto,
  RespondAssignmentDto,
  UpdateBookingStatusDto,
} from "./dto";
import { BookingsService } from "./bookings.service";

@ApiTags("bookings")
@UseGuards(DevAuthGuard)
@Controller("/bookings")
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  @Post()
  create(@CurrentUser() user: DevUser | undefined, @Body() dto: CreateBookingDto) {
    return this.service.create(user, dto);
  }

  @Get()
  list(@CurrentUser() user: DevUser | undefined, @Query("status") status?: string) {
    return this.service.list(user, { status });
  }

  @Get(":id")
  get(@CurrentUser() user: DevUser | undefined, @Param("id") id: string) {
    return this.service.get(user, id);
  }

  @Post(":id/approve")
  approve(@CurrentUser() user: DevUser | undefined, @Param("id") id: string, @Body() dto: ApproveBookingDto) {
    return this.service.approve(user, id, dto);
  }

  @Post(":id/assign")
  assign(@CurrentUser() user: DevUser | undefined, @Param("id") id: string, @Body() dto: AssignBookingDto) {
    return this.service.assign(user, id, dto);
  }

  @Post(":id/respond")
  respond(@CurrentUser() user: DevUser | undefined, @Param("id") id: string, @Body() dto: RespondAssignmentDto) {
    return this.service.respond(user, id, dto);
  }

  @Post(":id/status")
  updateStatus(
    @CurrentUser() user: DevUser | undefined,
    @Param("id") id: string,
    @Body() dto: UpdateBookingStatusDto,
  ) {
    return this.service.updateStatus(user, id, dto);
  }
}
