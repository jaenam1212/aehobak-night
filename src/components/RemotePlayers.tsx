import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SquashKnight } from './SquashKnight'
import { PLAYABLE } from '../data/characters'
import type { NetPlayer } from '../net/types'

function RemoteOne({ player }: { player: NetPlayer }) {
  const group = useRef<THREE.Group>(null)
  const target = useRef(new THREE.Vector3(player.x, player.y, player.z))
  const targetRot = useRef(player.rotY)
  const def = PLAYABLE.find((c) => c.id === player.characterId) ?? PLAYABLE[0]

  target.current.set(player.x, player.y, player.z)
  targetRot.current = player.rotY

  useFrame((_, delta) => {
    if (!group.current) return
    group.current.position.lerp(target.current, 1 - Math.pow(0.001, delta))
    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y,
      targetRot.current,
      1 - Math.pow(0.001, delta),
    )
  })

  return (
    <group ref={group} position={[player.x, player.y, player.z]}>
      <SquashKnight hue={def.hue} scale={def.scale * 0.95} dancing={false} />
      {player.voiceEnabled && (
        <mesh position={[0, 2.1, 0]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshBasicMaterial color="#ffb347" />
        </mesh>
      )}
    </group>
  )
}

export function RemotePlayers({ players }: { players: NetPlayer[] }) {
  return (
    <>
      {players.map((p) => (
        <RemoteOne key={p.id} player={p} />
      ))}
    </>
  )
}
