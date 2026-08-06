import { useEffect, useMemo, useState } from 'react'
import { createClubSocket, getPlayerId, type ClubClient } from './clubSocket'
import type { CharacterId, NetPlayer, NetSeat } from './types'

export function useClubNet(opts: {
  enabled: boolean
  characterId: CharacterId | null
  displayName: string
}) {
  const playerId = useMemo(() => getPlayerId(), [])
  const [client, setClient] = useState<ClubClient | null>(null)
  const [connected, setConnected] = useState(false)
  const [players, setPlayers] = useState<Record<string, NetPlayer>>({})
  const [seats, setSeats] = useState<NetSeat[]>([])
  const [mySeatId, setMySeatId] = useState<string | null>(null)

  useEffect(() => {
    if (!opts.enabled || !opts.characterId) return

    const c = createClubSocket({
      onState(snap) {
        const map: Record<string, NetPlayer> = {}
        for (const p of snap.players) map[p.id] = p
        setPlayers(map)
        setSeats(snap.seats)
        setMySeatId(map[playerId]?.seatId ?? null)
        setConnected(true)
      },
      onPlayerJoined(player) {
        setPlayers((prev) => ({ ...prev, [player.id]: player }))
      },
      onPlayerLeft({ playerId: id }) {
        setPlayers((prev) => {
          const next = { ...prev }
          delete next[id]
          return next
        })
      },
      onPlayerMoved(payload) {
        setPlayers((prev) => {
          const cur = prev[payload.id]
          if (!cur) return prev
          return {
            ...prev,
            [payload.id]: { ...cur, ...payload },
          }
        })
        if (payload.id === playerId) setMySeatId(payload.seatId)
      },
      onSeatsUpdate(next) {
        setSeats(next)
      },
      onPlayerVoice({ id, voiceEnabled }) {
        setPlayers((prev) => {
          const cur = prev[id]
          if (!cur) return prev
          return { ...prev, [id]: { ...cur, voiceEnabled } }
        })
      },
    })

    setClient(c)
    void c.join({
      playerId,
      name: opts.displayName,
      characterId: opts.characterId,
      roomId: 'main',
    })

    return () => {
      c.disconnect()
      setClient(null)
      setConnected(false)
    }
  }, [opts.enabled, opts.characterId, opts.displayName, playerId])

  const others = useMemo(
    () => Object.values(players).filter((p) => p.id !== playerId),
    [players, playerId],
  )

  return {
    playerId,
    client,
    connected,
    players,
    others,
    seats,
    mySeatId,
    setMySeatId,
  }
}
