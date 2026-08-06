import { io, Socket } from 'socket.io-client'
import type { CharacterId, NetPlayer, NetSeat, RoomSnapshot } from './types'

const SERVER_URL = import.meta.env.VITE_SERVER_URL ?? 'http://localhost:3001'

export type ClubSocketHandlers = {
  onState: (snap: RoomSnapshot) => void
  onPlayerJoined: (player: NetPlayer) => void
  onPlayerLeft: (payload: { playerId: string }) => void
  onPlayerMoved: (
    payload: Pick<NetPlayer, 'id' | 'x' | 'y' | 'z' | 'rotY' | 'seatId'>,
  ) => void
  onSeatsUpdate: (seats: NetSeat[]) => void
  onPlayerVoice: (payload: { id: string; voiceEnabled: boolean }) => void
}

export function createClubSocket(handlers: ClubSocketHandlers) {
  const socket: Socket = io(`${SERVER_URL}/club`, {
    transports: ['websocket', 'polling'],
    autoConnect: true,
  })

  socket.on('room:state', handlers.onState)
  socket.on('player:joined', handlers.onPlayerJoined)
  socket.on('player:left', handlers.onPlayerLeft)
  socket.on('player:moved', handlers.onPlayerMoved)
  socket.on('seats:update', handlers.onSeatsUpdate)
  socket.on('player:voice', handlers.onPlayerVoice)

  return {
    socket,
    join(input: {
      playerId: string
      name: string
      characterId: CharacterId
      roomId?: string
    }) {
      return socket.emitWithAck('room:join', input)
    },
    move(pose: { x: number; y: number; z: number; rotY: number }) {
      socket.emit('player:move', pose)
    },
    holdSeat(seatId: string) {
      return socket.emitWithAck('seat:hold', { seatId })
    },
    bookSeat(seatId: string) {
      return socket.emitWithAck('seat:book', { seatId })
    },
    releaseSeat(seatId: string) {
      return socket.emitWithAck('seat:release', { seatId })
    },
    toggleVoice(enabled: boolean) {
      return socket.emitWithAck('voice:toggle', { enabled })
    },
    disconnect() {
      socket.removeAllListeners()
      socket.disconnect()
    },
  }
}

export type ClubClient = ReturnType<typeof createClubSocket>

export function getPlayerId() {
  const key = 'aehobak-player-id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(key, id)
  }
  return id
}

export async function fetchVoiceToken(identity: string, name: string) {
  const res = await fetch(`${SERVER_URL}/voice/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomId: 'main', identity, name, canPublish: true }),
  })
  return res.json()
}
