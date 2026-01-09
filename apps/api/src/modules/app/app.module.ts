import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { PrismaModule } from "../prisma/prisma.module";
import { AuthModule } from "../auth/auth.module";
import { BookingsModule } from "../bookings/bookings.module";
import { FleetModule } from "../fleet/fleet.module";
import { RealtimeModule } from "../realtime/realtime.module";

@Module({
  imports: [PrismaModule, AuthModule, RealtimeModule, BookingsModule, FleetModule],
  controllers: [AppController],
})
export class AppModule {}

