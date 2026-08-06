import { Html } from '@react-three/drei'
import type { NetSeat } from '../net/types'

const KIND_COLOR: Record<NetSeat['kind'], string> = {
  vip: '#ff9800',
  booth: '#cddc39',
  table: '#8bc34a',
  bar: '#ffb347',
}

type SeatMarkersProps = {
  seats: NetSeat[]
  mySeatId: string | null
  nearSeatId: string | null
}

export function SeatMarkers({ seats, mySeatId, nearSeatId }: SeatMarkersProps) {
  return (
    <>
      {seats.map((seat) => {
        const color = KIND_COLOR[seat.kind]
        const mine = seat.id === mySeatId
        const near = seat.id === nearSeatId
        const taken = seat.status === 'booked' || seat.status === 'held'
        const isTable = seat.kind === 'table' || seat.kind === 'vip'
        return (
          <group key={seat.id} position={seat.position}>
            <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[seat.kind === 'vip' ? 1.35 : seat.kind === 'bar' ? 0.45 : 0.85, 24]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={mine || near ? 0.85 : taken ? 0.15 : 0.4}
                transparent
                opacity={taken && !mine ? 0.35 : 0.7}
              />
            </mesh>

            {isTable ? (
              <>
                <mesh position={[0, 0.55, 0]}>
                  <cylinderGeometry args={[0.55, 0.6, 0.12, 16]} />
                  <meshStandardMaterial color="#2a3324" metalness={0.35} roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.1, 0.14, 0.5, 8]} />
                  <meshStandardMaterial color="#1a2218" />
                </mesh>
                {/* chairs */}
                {[-0.85, 0.85].map((x) => (
                  <mesh key={x} position={[x, 0.32, 0.15]}>
                    <boxGeometry args={[0.35, 0.45, 0.35]} />
                    <meshStandardMaterial color="#243022" />
                  </mesh>
                ))}
              </>
            ) : seat.kind === 'booth' ? (
              <mesh position={[0, 0.4, -0.4]}>
                <boxGeometry args={[1.6, 0.7, 0.45]} />
                <meshStandardMaterial color="#243022" metalness={0.2} roughness={0.6} />
              </mesh>
            ) : (
              <mesh position={[0, 0.45, 0]}>
                <cylinderGeometry args={[0.18, 0.2, 0.7, 10]} />
                <meshStandardMaterial color="#2a3324" />
              </mesh>
            )}

            {(near || mine) && (
              <Html position={[0, 1.55, 0]} center distanceFactor={10}>
                <div className="seat-label">
                  {seat.label}
                  {mine
                    ? ' · 내 자리'
                    : seat.status === 'open'
                      ? ' · 예약 가능'
                      : ` · ${seat.bookedByName ?? '예약됨'}`}
                </div>
              </Html>
            )}
          </group>
        )
      })}
    </>
  )
}
