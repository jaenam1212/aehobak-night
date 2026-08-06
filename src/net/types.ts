export type CharacterId = 'chung' | 'noran' | 'jjin' | 'hoba'

export type SeatKind = 'booth' | 'table' | 'bar' | 'vip'
export type SeatStatus = 'open' | 'held' | 'booked'

export type NetSeat = {
  id: string
  label: string
  kind: SeatKind
  capacity: number
  position: [number, number, number]
  status: SeatStatus
  bookedBy: string | null
  bookedByName: string | null
  holdUntil: number | null
}

export type NetPlayer = {
  id: string
  name: string
  characterId: CharacterId
  x: number
  y: number
  z: number
  rotY: number
  seatId: string | null
  voiceEnabled: boolean
  updatedAt?: number
}

export type RoomSnapshot = {
  id: string
  name: string
  players: NetPlayer[]
  seats: NetSeat[]
}
