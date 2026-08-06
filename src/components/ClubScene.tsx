import { useRef, useMemo, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles, Html } from '@react-three/drei'
import * as THREE from 'three'
import { SquashKnight } from './SquashKnight'
import { Player } from './Player'
import { RemotePlayers } from './RemotePlayers'
import { SeatMarkers } from './SeatMarkers'
import type { CharacterDef, NpcDef } from '../data/characters'
import type { ClubClient } from '../net/clubSocket'
import type { NetPlayer, NetSeat } from '../net/types'

function DiscoBall() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.6
  })

  return (
    <mesh ref={ref} position={[0, 5.2, 0]}>
      <icosahedronGeometry args={[0.55, 1]} />
      <meshStandardMaterial
        color="#f5f5f5"
        metalness={1}
        roughness={0.05}
        emissive="#ffffff"
        emissiveIntensity={0.15}
      />
    </mesh>
  )
}

function NeonRing({
  radius,
  y,
  color,
  speed = 1,
}: {
  radius: number
  y: number
  color: string
  speed?: number
}) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    const pulse = 0.4 + Math.sin(clock.elapsedTime * speed * 2) * 0.35
    const mat = ref.current.material as THREE.MeshStandardMaterial
    mat.emissiveIntensity = pulse
  })

  return (
    <mesh ref={ref} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, 0.04, 8, 64]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} toneMapped={false} />
    </mesh>
  )
}

function BeatLights() {
  const lights = useRef<THREE.PointLight[]>([])
  const colors = useMemo(
    () => ['#8bc34a', '#ff9800', '#ffeb3b', '#cddc39', '#ff6f00'],
    [],
  )

  useFrame(({ clock }) => {
    const beat = Math.pow(Math.abs(Math.sin(clock.elapsedTime * 2.1)), 4)
    lights.current.forEach((light, i) => {
      if (!light) return
      light.intensity = 1.2 + beat * 4.5
      light.position.x = Math.cos(clock.elapsedTime * 0.7 + i) * 4
      light.position.z = Math.sin(clock.elapsedTime * 0.7 + i) * 4
    })
  })

  return (
    <>
      {colors.map((c, i) => (
        <pointLight
          key={c}
          ref={(el) => {
            if (el) lights.current[i] = el
          }}
          color={c}
          intensity={2}
          distance={14}
          position={[Math.cos(i) * 4, 3.5, Math.sin(i) * 4]}
        />
      ))}
    </>
  )
}

function NeonSign() {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    const flicker = 0.85 + Math.sin(clock.elapsedTime * 18) * 0.08 + Math.random() * 0.05
    ref.current.children.forEach((child) => {
      const mesh = child as THREE.Mesh
      const mat = mesh.material as THREE.MeshStandardMaterial
      if (mat?.emissiveIntensity !== undefined) mat.emissiveIntensity = flicker * 1.4
    })
  })

  return (
    <group ref={ref} position={[0, 3.8, -6.2]}>
      <mesh position={[0, 0, -0.08]}>
        <boxGeometry args={[5.2, 1.4, 0.12]} />
        <meshStandardMaterial color="#0d1f14" />
      </mesh>
      {[
        [-1.8, '#a8e063'],
        [-0.6, '#ffb347'],
        [0.6, '#a8e063'],
        [1.8, '#ff9800'],
      ].map(([x, color], i) => (
        <mesh key={i} position={[x as number, 0, 0]}>
          <boxGeometry args={[0.9, 0.85, 0.08]} />
          <meshStandardMaterial
            color={color as string}
            emissive={color as string}
            emissiveIntensity={1.2}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}

function Floor() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[9, 64]} />
        <meshStandardMaterial color="#0f2418" metalness={0.4} roughness={0.35} />
      </mesh>
      {Array.from({ length: 36 }).map((_, i) => {
        const row = Math.floor(i / 6) - 2.5
        const col = (i % 6) - 2.5
        const warm = (row + col) % 2 === 0
        return (
          <mesh
            key={i}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[col * 1.4, 0.01, row * 1.4]}
            receiveShadow
          >
            <planeGeometry args={[1.25, 1.25]} />
            <meshStandardMaterial
              color={warm ? '#1a3d28' : '#12281c'}
              emissive={warm ? '#3d7a2a' : '#1a4020'}
              emissiveIntensity={0.15}
              metalness={0.5}
              roughness={0.3}
            />
          </mesh>
        )
      })}
    </group>
  )
}

function NpcActor({
  npc,
  showPrompt,
}: {
  npc: NpcDef
  showPrompt: boolean
}) {
  return (
    <group>
      <SquashKnight
        position={npc.position}
        hue={npc.hue}
        scale={npc.scale}
        dancing
        danceOffset={npc.danceOffset}
      />
      {showPrompt && (
        <Html position={[npc.position[0], 2.35, npc.position[2]]} center distanceFactor={8}>
          <div className="npc-prompt">E · 말하기</div>
        </Html>
      )}
    </group>
  )
}

type ClubSceneProps = {
  playing: boolean
  character: CharacterDef | null
  npcs: NpcDef[]
  nearNpc: NpcDef | null
  nearSeat: NetSeat | null
  talking: boolean
  moveInput: { x: number; z: number }
  onNearNpc: (npc: NpcDef | null) => void
  onNearSeat: (seat: NetSeat | null) => void
  playerPosRef: MutableRefObject<THREE.Vector3>
  seats: NetSeat[]
  mySeatId: string | null
  others: NetPlayer[]
  club: ClubClient | null
}

export function ClubScene({
  playing,
  character,
  npcs,
  nearNpc,
  nearSeat,
  talking,
  moveInput,
  onNearNpc,
  onNearSeat,
  playerPosRef,
  seats,
  mySeatId,
  others,
  club,
}: ClubSceneProps) {
  return (
    <>
      <color attach="background" args={['#06100b']} />
      <fog attach="fog" args={['#06100b', 8, 22]} />

      <ambientLight intensity={0.25} color="#4a6b3a" />
      <hemisphereLight args={['#6b8f4e', '#0a1a12', 0.4]} />
      <spotLight
        position={[0, 8, 2]}
        angle={0.55}
        penumbra={0.6}
        intensity={3}
        color="#c8e6a0"
        castShadow
      />

      <BeatLights />
      <DiscoBall />
      <NeonSign />
      <NeonRing radius={3.2} y={0.05} color="#8bc34a" speed={1} />
      <NeonRing radius={5.5} y={0.05} color="#ff9800" speed={1.4} />
      <Floor />

      <SeatMarkers seats={seats} mySeatId={mySeatId} nearSeatId={nearSeat?.id ?? null} />

      {npcs.map((npc) => (
        <NpcActor
          key={npc.id}
          npc={npc}
          showPrompt={playing && !talking && nearNpc?.id === npc.id}
        />
      ))}

      {playing && <RemotePlayers players={others} />}

      {playing && character && (
        <Player
          character={character}
          npcs={npcs}
          seats={seats}
          mySeatId={mySeatId}
          talking={talking}
          moveInput={moveInput}
          onNearNpc={onNearNpc}
          onNearSeat={onNearSeat}
          playerPosRef={playerPosRef}
          club={club}
        />
      )}

      <Sparkles count={80} scale={[12, 6, 12]} size={3} speed={0.4} color="#d4ff8a" position={[0, 2, 0]} />
      <Sparkles count={40} scale={[10, 4, 10]} size={5} speed={0.2} color="#ffb347" position={[0, 3, 0]} />

      <mesh position={[0, 3, -6.5]}>
        <boxGeometry args={[16, 7, 0.3]} />
        <meshStandardMaterial color="#0a1810" />
      </mesh>
      <mesh position={[-7.5, 3, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[14, 7, 0.3]} />
        <meshStandardMaterial color="#0a1810" />
      </mesh>
      <mesh position={[7.5, 3, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[14, 7, 0.3]} />
        <meshStandardMaterial color="#0a1810" />
      </mesh>
    </>
  )
}
