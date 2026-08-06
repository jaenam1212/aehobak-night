import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ClubService } from '../club/club.service';
import type { CharacterId } from '../club/club.types';

type JoinPayload = {
  roomId?: string;
  playerId: string;
  name: string;
  characterId: CharacterId;
};

type MovePayload = {
  roomId?: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
};

type SeatPayload = {
  roomId?: string;
  seatId: string;
};

@WebSocketGateway({
  cors: { origin: true, credentials: true },
  namespace: '/club',
})
export class ClubGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly club: ClubService) {}

  handleConnection(client: Socket) {
    client.data.roomId = null;
    client.data.playerId = null;
  }

  handleDisconnect(client: Socket) {
    const roomId = client.data.roomId as string | null;
    const playerId = client.data.playerId as string | null;
    if (!roomId || !playerId) return;
    this.club.leavePlayer(roomId, playerId);
    client.to(roomId).emit('player:left', { playerId });
    this.server.to(roomId).emit('seats:update', this.club.listSeats(roomId));
  }

  @SubscribeMessage('room:join')
  onJoin(@ConnectedSocket() client: Socket, @MessageBody() body: JoinPayload) {
    const roomId = body.roomId ?? 'main';
    this.club.ensureRoom(roomId);
    const player = this.club.joinPlayer(roomId, {
      id: body.playerId,
      name: body.name || '애호박',
      characterId: body.characterId,
    });

    if (client.data.roomId && client.data.roomId !== roomId) {
      void client.leave(client.data.roomId as string);
    }

    client.data.roomId = roomId;
    client.data.playerId = player.id;
    void client.join(roomId);

    client.emit('room:state', this.club.snapshot(roomId));
    client.to(roomId).emit('player:joined', player);
    return { ok: true, player };
  }

  @SubscribeMessage('player:move')
  onMove(@ConnectedSocket() client: Socket, @MessageBody() body: MovePayload) {
    const roomId = (body.roomId ?? client.data.roomId ?? 'main') as string;
    const playerId = client.data.playerId as string | null;
    if (!playerId) return { ok: false };
    const player = this.club.movePlayer(roomId, playerId, body);
    if (!player) return { ok: false };
    client.to(roomId).emit('player:moved', {
      id: player.id,
      x: player.x,
      y: player.y,
      z: player.z,
      rotY: player.rotY,
      seatId: player.seatId,
    });
    return { ok: true };
  }

  @SubscribeMessage('seat:hold')
  onHold(@ConnectedSocket() client: Socket, @MessageBody() body: SeatPayload) {
    const roomId = (body.roomId ?? client.data.roomId ?? 'main') as string;
    const playerId = client.data.playerId as string;
    const player = this.club.getRoom(roomId).players.get(playerId);
    if (!player) return { ok: false, reason: '입장 필요' };
    const result = this.club.holdSeat(roomId, body.seatId, playerId, player.name);
    if (result.ok) {
      this.server.to(roomId).emit('seats:update', this.club.listSeats(roomId));
    }
    return result;
  }

  @SubscribeMessage('seat:book')
  onBook(@ConnectedSocket() client: Socket, @MessageBody() body: SeatPayload) {
    const roomId = (body.roomId ?? client.data.roomId ?? 'main') as string;
    const playerId = client.data.playerId as string;
    const result = this.club.confirmBooking(roomId, body.seatId, playerId);
    if (result.ok) {
      this.server.to(roomId).emit('seats:update', this.club.listSeats(roomId));
      this.server.to(roomId).emit('player:moved', {
        id: result.player.id,
        x: result.player.x,
        y: result.player.y,
        z: result.player.z,
        rotY: result.player.rotY,
        seatId: result.player.seatId,
      });
    }
    return result;
  }

  @SubscribeMessage('seat:release')
  onRelease(@ConnectedSocket() client: Socket, @MessageBody() body: SeatPayload) {
    const roomId = (body.roomId ?? client.data.roomId ?? 'main') as string;
    const playerId = client.data.playerId as string;
    const result = this.club.releaseSeat(roomId, body.seatId, playerId);
    if (result.ok) {
      this.server.to(roomId).emit('seats:update', this.club.listSeats(roomId));
    }
    return result;
  }

  @SubscribeMessage('voice:toggle')
  onVoice(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { roomId?: string; enabled: boolean },
  ) {
    const roomId = (body.roomId ?? client.data.roomId ?? 'main') as string;
    const playerId = client.data.playerId as string;
    const player = this.club.setVoice(roomId, playerId, body.enabled);
    if (!player) return { ok: false };
    this.server.to(roomId).emit('player:voice', {
      id: player.id,
      voiceEnabled: player.voiceEnabled,
    });
    return { ok: true, player };
  }
}
