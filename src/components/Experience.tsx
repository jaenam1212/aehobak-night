import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { Suspense, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { ClubScene } from './ClubScene'
import type { CharacterDef, NpcDef } from '../data/characters'
import type { ClubClient } from '../net/clubSocket'
import type { NetPlayer, NetSeat } from '../net/types'

type ExperienceProps = {
  phase: 'gate' | 'select' | 'play'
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

export function Experience(props: ExperienceProps) {
  const playing = props.phase === 'play'

  return (
    <Canvas shadows dpr={[1, 1.75]} gl={{ antialias: true, alpha: false }}>
      <PerspectiveCamera makeDefault position={[0, 3.2, 8.5]} fov={50} />
      <Suspense fallback={null}>
        <ClubScene
          playing={playing}
          character={props.character}
          npcs={props.npcs}
          nearNpc={props.nearNpc}
          nearSeat={props.nearSeat}
          talking={props.talking}
          moveInput={props.moveInput}
          onNearNpc={props.onNearNpc}
          onNearSeat={props.onNearSeat}
          playerPosRef={props.playerPosRef}
          seats={props.seats}
          mySeatId={props.mySeatId}
          others={props.others}
          club={props.club}
        />
      </Suspense>
      {!playing && (
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minPolarAngle={0.4}
          maxPolarAngle={Math.PI / 2.1}
          autoRotate
          autoRotateSpeed={0.55}
          target={[0, 1.2, 0]}
        />
      )}
    </Canvas>
  )
}
