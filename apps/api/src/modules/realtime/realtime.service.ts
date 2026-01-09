import { Injectable } from "@nestjs/common";
import { RealtimeGateway } from "./realtime.gateway";

@Injectable()
export class RealtimeService {
  constructor(private readonly gateway: RealtimeGateway) {}

  emitToOrg(orgId: string, event: string, payload: unknown) {
    this.gateway.server.to(`org:${orgId}`).emit(event, payload);
  }

  emitToBooking(bookingId: string, event: string, payload: unknown) {
    this.gateway.server.to(`booking:${bookingId}`).emit(event, payload);
  }
}

