import { useRef, useMemo, forwardRef, useImperativeHandle } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export type SquashKnightHandle = {
  group: THREE.Group | null
}

type SquashKnightProps = {
  position?: [number, number, number]
  rotationY?: number
  scale?: number
  hue?: number
  /** NPC dance bob — off for player-controlled */
  dancing?: boolean
  danceOffset?: number
  selected?: boolean
}

export const SquashKnight = forwardRef<SquashKnightHandle, SquashKnightProps>(
  function SquashKnight(
    {
      position = [0, 0, 0],
      rotationY = 0,
      scale = 1,
      hue = 0.28,
      dancing = false,
      danceOffset = 0,
      selected = false,
    },
    ref,
  ) {
    const group = useRef<THREE.Group>(null)
    const color = useMemo(() => new THREE.Color().setHSL(hue, 0.65, 0.48), [hue])
    const dark = useMemo(() => color.clone().multiplyScalar(0.65), [color])

    useImperativeHandle(ref, () => ({
      get group() {
        return group.current
      },
    }))

    useFrame(({ clock }) => {
      if (!group.current || !dancing) return
      const t = clock.elapsedTime + danceOffset
      const bounce = Math.abs(Math.sin(t * 4.2)) * 0.28
      group.current.position.y = position[1] + bounce
      group.current.rotation.y = rotationY + Math.sin(t * 1.8) * 0.35
      group.current.rotation.z = Math.sin(t * 3.4) * 0.06
    })

    return (
      <group
        ref={group}
        position={position}
        rotation={[0, rotationY, 0]}
        scale={scale}
      >
        {selected && (
          <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.55, 0.72, 32]} />
            <meshBasicMaterial color="#a8e063" transparent opacity={0.85} />
          </mesh>
        )}

        {/* stem */}
        <mesh position={[0, 1.55, 0]}>
          <cylinderGeometry args={[0.08, 0.12, 0.35, 8]} />
          <meshStandardMaterial color="#3d5c1a" roughness={0.8} />
        </mesh>
        <mesh position={[0.12, 1.7, 0]} rotation={[0, 0, 0.6]}>
          <boxGeometry args={[0.28, 0.08, 0.02]} />
          <meshStandardMaterial color="#5a8a28" />
        </mesh>

        {/* body */}
        <mesh position={[0, 0.75, 0]} castShadow>
          <capsuleGeometry args={[0.42, 0.85, 8, 16]} />
          <meshStandardMaterial color={color} roughness={0.45} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.75, 0]} scale={[0.92, 1, 0.92]}>
          <capsuleGeometry args={[0.42, 0.85, 6, 12]} />
          <meshStandardMaterial color={dark} roughness={0.55} transparent opacity={0.35} />
        </mesh>

        {/* face */}
        <mesh position={[-0.14, 0.95, 0.38]}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshStandardMaterial color="#1a1208" emissive="#ff8c2a" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0.14, 0.95, 0.38]}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshStandardMaterial color="#1a1208" emissive="#ff8c2a" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, 0.72, 0.4]} rotation={[0.2, 0, 0]}>
          <boxGeometry args={[0.22, 0.06, 0.04]} />
          <meshStandardMaterial color="#1a1208" emissive="#ff6b1a" emissiveIntensity={0.5} />
        </mesh>

        {/* empty hands — just arms */}
        <mesh position={[-0.5, 0.85, 0]} rotation={[0, 0, 0.35]}>
          <capsuleGeometry args={[0.09, 0.4, 4, 8]} />
          <meshStandardMaterial color={color} />
        </mesh>
        <mesh position={[0.5, 0.85, 0]} rotation={[0, 0, -0.35]}>
          <capsuleGeometry args={[0.09, 0.4, 4, 8]} />
          <meshStandardMaterial color={color} />
        </mesh>

        {/* legs */}
        <mesh position={[-0.18, 0.12, 0]}>
          <capsuleGeometry args={[0.1, 0.28, 4, 8]} />
          <meshStandardMaterial color={dark} />
        </mesh>
        <mesh position={[0.18, 0.12, 0]}>
          <capsuleGeometry args={[0.1, 0.28, 4, 8]} />
          <meshStandardMaterial color={dark} />
        </mesh>
      </group>
    )
  },
)
