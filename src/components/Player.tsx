import { useEffect, useRef, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { SquashKnight } from './SquashKnight'
import type { CharacterDef, NpcDef } from '../data/characters'
import type { ClubClient } from '../net/clubSocket'
import type { NetSeat } from '../net/types'

const SPEED = 4.2
const BOUNDS = 11.5
const TALK_RANGE = 2.1
const SEAT_RANGE = 1.8

type Keys = Record<string, boolean>

type PlayerProps = {
  character: CharacterDef
  npcs: NpcDef[]
  seats: NetSeat[]
  mySeatId: string | null
  talking: boolean
  moveInput: { x: number; z: number }
  onNearNpc: (npc: NpcDef | null) => void
  onNearSeat: (seat: NetSeat | null) => void
  playerPosRef: MutableRefObject<THREE.Vector3>
  club: ClubClient | null
}

export function Player({
  character,
  npcs,
  seats,
  mySeatId,
  talking,
  moveInput,
  onNearNpc,
  onNearSeat,
  playerPosRef,
  club,
}: PlayerProps) {
  const group = useRef<THREE.Group>(null)
  const keys = useRef<Keys>({})
  const facing = useRef(0)
  const { camera } = useThree()
  const nearNpcId = useRef<string | null>(null)
  const nearSeatId = useRef<string | null>(null)
  const sendAcc = useRef(0)
  const seated = Boolean(mySeatId)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.code] = true
    }
    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  useEffect(() => {
    if (!group.current || !mySeatId) return
    const seat = seats.find((s) => s.id === mySeatId)
    if (!seat) return
    group.current.position.set(seat.position[0], 0, seat.position[2])
    playerPosRef.current.copy(group.current.position)
  }, [mySeatId, seats, playerPosRef])

  useFrame((_, delta) => {
    if (!group.current || talking) return

    if (!seated) {
      let x = moveInput.x
      let z = moveInput.z
      if (keys.current['KeyW'] || keys.current['ArrowUp']) z -= 1
      if (keys.current['KeyS'] || keys.current['ArrowDown']) z += 1
      if (keys.current['KeyA'] || keys.current['ArrowLeft']) x -= 1
      if (keys.current['KeyD'] || keys.current['ArrowRight']) x += 1

      const len = Math.hypot(x, z)
      if (len > 0) {
        x /= len
        z /= len
        facing.current = Math.atan2(x, z)
        group.current.position.x = THREE.MathUtils.clamp(
          group.current.position.x + x * SPEED * delta,
          -BOUNDS,
          BOUNDS,
        )
        group.current.position.z = THREE.MathUtils.clamp(
          group.current.position.z + z * SPEED * delta,
          -BOUNDS,
          BOUNDS,
        )
        group.current.rotation.y = facing.current
        group.current.position.y = Math.abs(Math.sin(performance.now() * 0.012)) * 0.12
      } else {
        group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, 0, 0.2)
      }
    } else {
      group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, 0, 0.2)
    }

    playerPosRef.current.copy(group.current.position)

    const ideal = new THREE.Vector3(
      group.current.position.x,
      group.current.position.y + 4.2,
      group.current.position.z + 6.2,
    )
    camera.position.lerp(ideal, 1 - Math.pow(0.001, delta))
    camera.lookAt(
      group.current.position.x,
      group.current.position.y + 1.1,
      group.current.position.z,
    )

    let closestNpc: NpcDef | null = null
    let bestNpc = TALK_RANGE
    for (const npc of npcs) {
      const d = Math.hypot(
        group.current.position.x - npc.position[0],
        group.current.position.z - npc.position[2],
      )
      if (d < bestNpc) {
        bestNpc = d
        closestNpc = npc
      }
    }
    const npcId = closestNpc?.id ?? null
    if (npcId !== nearNpcId.current) {
      nearNpcId.current = npcId
      onNearNpc(closestNpc)
    }

    let closestSeat: NetSeat | null = null
    let bestSeat = SEAT_RANGE
    for (const seat of seats) {
      const d = Math.hypot(
        group.current.position.x - seat.position[0],
        group.current.position.z - seat.position[2],
      )
      if (d < bestSeat) {
        bestSeat = d
        closestSeat = seat
      }
    }
    const seatId = closestSeat?.id ?? null
    if (seatId !== nearSeatId.current) {
      nearSeatId.current = seatId
      onNearSeat(closestSeat)
    }

    sendAcc.current += delta
    if (club && sendAcc.current > 0.1 && !seated) {
      sendAcc.current = 0
      club.move({
        x: group.current.position.x,
        y: group.current.position.y,
        z: group.current.position.z,
        rotY: group.current.rotation.y,
      })
    }
  })

  return (
    <group ref={group} position={[0, 0, 0.5]}>
      <SquashKnight
        hue={character.hue}
        scale={character.scale}
        selected
        dancing={false}
      />
    </group>
  )
}
