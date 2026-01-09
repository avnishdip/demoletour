import { Logger } from "@nestjs/common";
import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Server, Socket } from "socket.io";

@WebSocketGateway({
  cors: { origin: "*" },
  path: "/ws",
})
export class RealtimeGateway {
  private readonly logger = new Logger(RealtimeGateway.name);

  @WebSocketServer()
  server!: Server;

  handleConnection(socket: Socket) {
    const orgId = socket.handshake.auth?.orgId as string | undefined;
    if (orgId) socket.join(`org:${orgId}`);
    this.logger.log(`connected ${socket.id} org=${orgId ?? "none"}`);
  }

  @SubscribeMessage("subscribeBooking")
  subscribeBooking(@ConnectedSocket() socket: Socket, @MessageBody() data: { bookingId: string }) {
    socket.join(`booking:${data.bookingId}`);
    return { ok: true };
  }
}

