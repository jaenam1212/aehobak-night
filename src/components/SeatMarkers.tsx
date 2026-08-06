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
  onHoverSeat?: (id: string | null) => void
}

export function SeatMarkers({ seats, mySeatId, nearSeatId }: SeatMarkersProps) {
  return (
    <>
      {seats.map((seat) => {
        const color = KIND_COLOR[seat.kind]
        const mine = seat.id === mySeatId
        const near = seat.id === nearSeatId
        const taken = seat.status === 'booked' || seat.status === 'held'
        return (
          <group key={seat.id} position={seat.position}>
            <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[seat.kind === 'vip' ? 1.1 : 0.7, 24]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={mine || near ? 0.85 : taken ? 0.15 : 0.4}
                transparent
                opacity={taken && !mine ? 0.35 : 0.7}
              />
            </mesh>
            {/* seat furniture stub */}
            <mesh position={[0, 0.35, -0.35]}>
              <boxGeometry args={[seat.kind === 'bar' ? 0.5 : 1.1, 0.45, 0.35]} />
              <meshStandardMaterial color="#1a2e20" metalness={0.3} roughness={0.5} />
            </mesh>
            {(near || mine) && (
              <Html position={[0, 1.4, 0]} center distanceFactor={10}>
                <div className="seat-label">
                  {seat.label}
                  {mine ? ' · 내 자리' : seat.status === 'open' ? ' · 예약 가능' : ` · ${seat.bookedByName ?? '예약됨'}`}
                </div>
              </Html>
            )}
          </group>
        )
      })}
    </>
  )
}
