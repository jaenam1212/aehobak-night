import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

type Stick = {
  originX: number
  originY: number
  knobX: number
  knobY: number
  pointerId: number
}

type VirtualJoystickProps = {
  onChange: (input: { x: number; z: number }) => void
  disabled?: boolean
}

const MAX_RADIUS = 56

export function VirtualJoystick({ onChange, disabled }: VirtualJoystickProps) {
  const [stick, setStick] = useState<Stick | null>(null)
  const active = useRef(false)

  const emit = useCallback(
    (dx: number, dy: number) => {
      const len = Math.hypot(dx, dy)
      if (len < 8) {
        onChange({ x: 0, z: 0 })
        return
      }
      const clamped = Math.min(len, MAX_RADIUS)
      const nx = (dx / len) * (clamped / MAX_RADIUS)
      const nz = (dy / len) * (clamped / MAX_RADIUS)
      // screen Y down → world +Z forward/back
      onChange({ x: nx, z: nz })
    },
    [onChange],
  )

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || active.current) return
    const t = e.target as HTMLElement
    if (t.closest('[data-no-stick]')) return

    active.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    setStick({
      originX: e.clientX,
      originY: e.clientY,
      knobX: e.clientX,
      knobY: e.clientY,
      pointerId: e.pointerId,
    })
    onChange({ x: 0, z: 0 })
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!active.current || !stick || e.pointerId !== stick.pointerId) return
    const dx = e.clientX - stick.originX
    const dy = e.clientY - stick.originY
    const len = Math.hypot(dx, dy)
    const scale = len > MAX_RADIUS ? MAX_RADIUS / len : 1
    setStick((s) =>
      s
        ? {
            ...s,
            knobX: s.originX + dx * scale,
            knobY: s.originY + dy * scale,
          }
        : s,
    )
    emit(dx, dy)
  }

  const end = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!active.current || (stick && e.pointerId !== stick.pointerId)) return
    active.current = false
    setStick(null)
    onChange({ x: 0, z: 0 })
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
  }

  return (
    <div
      className="joystick-layer"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
    >
      {stick && (
        <div
          className="joystick-base"
          style={{ left: stick.originX, top: stick.originY }}
        >
          <div
            className="joystick-knob"
            style={{
              transform: `translate(${stick.knobX - stick.originX}px, ${stick.knobY - stick.originY}px)`,
            }}
          />
        </div>
      )}
    </div>
  )
}
