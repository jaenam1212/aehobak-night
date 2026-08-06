export type CharacterId = 'chung' | 'noran' | 'jjin' | 'hoba';

export type SeatKind = 'booth' | 'table' | 'bar' | 'vip';

export type SeatStatus = 'open' | 'held' | 'booked';

export interface Seat {
  id: string;
  label: string;
  kind: SeatKind;
  capacity: number;
  /** world position on club floor */
  position: [number, number, number];
  status: SeatStatus;
  bookedBy: string | null;
  bookedByName: string | null;
  holdUntil: number | null;
}

export interface PlayerState {
  id: string;
  name: string;
  characterId: CharacterId;
  x: number;
  y: number;
  z: number;
  rotY: number;
  seatId: string | null;
  voiceEnabled: boolean;
  updatedAt: number;
}

export interface ClubRoom {
  id: string;
  name: string;
  players: Map<string, PlayerState>;
  seats: Map<string, Seat>;
}
