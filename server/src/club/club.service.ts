import { Injectable, OnModuleInit } from '@nestjs/common';
import {
  CharacterId,
  ClubRoom,
  PlayerState,
  Seat,
  SeatKind,
} from './club.types';

const DEFAULT_SEATS: Array<{
  id: string;
  label: string;
  kind: SeatKind;
  capacity: number;
  position: [number, number, number];
}> = [
  // lounge / tables — separated from dance stage (stage around z <= 1)
  { id: 'vip-1', label: 'VIP 1', kind: 'vip', capacity: 4, position: [-10, 0, 7.5] },
  { id: 'vip-2', label: 'VIP 2', kind: 'vip', capacity: 4, position: [10, 0, 7.5] },
  { id: 'booth-a', label: '부스 A', kind: 'booth', capacity: 3, position: [-11, 0, 3.2] },
  { id: 'booth-b', label: '부스 B', kind: 'booth', capacity: 3, position: [11, 0, 3.2] },
  { id: 'table-1', label: '테이블 1', kind: 'table', capacity: 2, position: [-4.8, 0, 9.2] },
  { id: 'table-2', label: '테이블 2', kind: 'table', capacity: 2, position: [0, 0, 10.2] },
  { id: 'table-3', label: '테이블 3', kind: 'table', capacity: 2, position: [4.8, 0, 9.2] },
  { id: 'bar-1', label: '바 1', kind: 'bar', capacity: 1, position: [-2.2, 0, 11.4] },
  { id: 'bar-2', label: '바 2', kind: 'bar', capacity: 1, position: [0, 0, 11.4] },
  { id: 'bar-3', label: '바 3', kind: 'bar', capacity: 1, position: [2.2, 0, 11.4] },
];

@Injectable()
export class ClubService implements OnModuleInit {
  private readonly rooms = new Map<string, ClubRoom>();

  onModuleInit() {
    this.ensureRoom('main');
  }

  ensureRoom(roomId = 'main'): ClubRoom {
    let room = this.rooms.get(roomId);
    if (room) return room;

    const seats = new Map<string, Seat>();
    for (const s of DEFAULT_SEATS) {
      seats.set(s.id, {
        ...s,
        status: 'open',
        bookedBy: null,
        bookedByName: null,
        holdUntil: null,
      });
    }

    room = {
      id: roomId,
      name: '애호박 나이트',
      players: new Map(),
      seats,
    };
    this.rooms.set(roomId, room);
    return room;
  }

  getRoom(roomId = 'main'): ClubRoom {
    return this.ensureRoom(roomId);
  }

  listSeats(roomId = 'main') {
    return [...this.getRoom(roomId).seats.values()];
  }

  listPlayers(roomId = 'main') {
    return [...this.getRoom(roomId).players.values()];
  }

  joinPlayer(
    roomId: string,
    player: {
      id: string;
      name: string;
      characterId: CharacterId;
    },
  ): PlayerState {
    const room = this.getRoom(roomId);
    const existing = room.players.get(player.id);
    if (existing) {
      existing.name = player.name;
      existing.characterId = player.characterId;
      existing.updatedAt = Date.now();
      return existing;
    }

    const state: PlayerState = {
      id: player.id,
      name: player.name,
      characterId: player.characterId,
      x: 0,
      y: 0,
      z: 2.5,
      rotY: 0,
      seatId: null,
      voiceEnabled: false,
      updatedAt: Date.now(),
    };
    room.players.set(player.id, state);
    return state;
  }

  leavePlayer(roomId: string, playerId: string) {
    const room = this.getRoom(roomId);
    const player = room.players.get(playerId);
    if (player?.seatId) {
      this.releaseSeat(roomId, player.seatId, playerId);
    }
    room.players.delete(playerId);
  }

  movePlayer(
    roomId: string,
    playerId: string,
    pose: { x: number; y: number; z: number; rotY: number },
  ): PlayerState | null {
    const player = this.getRoom(roomId).players.get(playerId);
    if (!player) return null;
    if (player.seatId) return player;
    player.x = pose.x;
    player.y = pose.y;
    player.z = pose.z;
    player.rotY = pose.rotY;
    player.updatedAt = Date.now();
    return player;
  }

  holdSeat(roomId: string, seatId: string, playerId: string, playerName: string) {
    this.expireHolds(roomId);
    const room = this.getRoom(roomId);
    const seat = room.seats.get(seatId);
    if (!seat) return { ok: false as const, reason: '좌석 없음' };
    if (seat.status === 'booked' && seat.bookedBy !== playerId) {
      return { ok: false as const, reason: '이미 예약됨' };
    }
    if (seat.status === 'held' && seat.bookedBy !== playerId) {
      return { ok: false as const, reason: '다른 사람이 잡는 중' };
    }

    // one seat per player
    for (const s of room.seats.values()) {
      if (s.bookedBy === playerId && s.id !== seatId) {
        s.status = 'open';
        s.bookedBy = null;
        s.bookedByName = null;
        s.holdUntil = null;
      }
    }

    seat.status = 'held';
    seat.bookedBy = playerId;
    seat.bookedByName = playerName;
    seat.holdUntil = Date.now() + 60_000;
    return { ok: true as const, seat };
  }

  confirmBooking(roomId: string, seatId: string, playerId: string) {
    this.expireHolds(roomId);
    const room = this.getRoom(roomId);
    const seat = room.seats.get(seatId);
    const player = room.players.get(playerId);
    if (!seat || !player) return { ok: false as const, reason: '좌석/플레이어 없음' };
    if (seat.bookedBy !== playerId || seat.status !== 'held') {
      return { ok: false as const, reason: '홀드된 좌석이 아님' };
    }

    seat.status = 'booked';
    seat.holdUntil = null;
    player.seatId = seat.id;
    player.x = seat.position[0];
    player.y = seat.position[1];
    player.z = seat.position[2];
    player.updatedAt = Date.now();
    return { ok: true as const, seat, player };
  }

  releaseSeat(roomId: string, seatId: string, playerId: string) {
    const room = this.getRoom(roomId);
    const seat = room.seats.get(seatId);
    if (!seat) return { ok: false as const, reason: '좌석 없음' };
    if (seat.bookedBy && seat.bookedBy !== playerId) {
      return { ok: false as const, reason: '네 좌석이 아님' };
    }
    seat.status = 'open';
    seat.bookedBy = null;
    seat.bookedByName = null;
    seat.holdUntil = null;
    const player = room.players.get(playerId);
    if (player?.seatId === seatId) player.seatId = null;
    return { ok: true as const, seat };
  }

  setVoice(roomId: string, playerId: string, enabled: boolean) {
    const player = this.getRoom(roomId).players.get(playerId);
    if (!player) return null;
    player.voiceEnabled = enabled;
    player.updatedAt = Date.now();
    return player;
  }

  snapshot(roomId = 'main') {
    const room = this.getRoom(roomId);
    return {
      id: room.id,
      name: room.name,
      players: this.listPlayers(roomId),
      seats: this.listSeats(roomId),
    };
  }

  private expireHolds(roomId: string) {
    const now = Date.now();
    for (const seat of this.getRoom(roomId).seats.values()) {
      if (seat.status === 'held' && seat.holdUntil && seat.holdUntil < now) {
        seat.status = 'open';
        seat.bookedBy = null;
        seat.bookedByName = null;
        seat.holdUntil = null;
      }
    }
  }
}
