import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Experience } from './components/Experience'
import { PLAYABLE, NPCS, getCharacter, type CharacterId, type NpcDef } from './data/characters'
import { useClubNet } from './net/useClubNet'
import { fetchVoiceToken } from './net/clubSocket'
import type { NetSeat } from './net/types'
import './App.css'

type Phase = 'gate' | 'select' | 'play'

export default function App() {
  const [phase, setPhase] = useState<Phase>('gate')
  const [selectedId, setSelectedId] = useState<CharacterId>('chung')
  const [nearNpc, setNearNpc] = useState<NpcDef | null>(null)
  const [nearSeat, setNearSeat] = useState<NetSeat | null>(null)
  const [talking, setTalking] = useState(false)
  const [lineIndex, setLineIndex] = useState(0)
  const [moveInput, setMoveInput] = useState({ x: 0, z: 0 })
  const [voiceMsg, setVoiceMsg] = useState<string | null>(null)
  const [bookingBusy, setBookingBusy] = useState(false)
  const playerPosRef = useRef(new THREE.Vector3(0, 0, 2.5))
  const character = phase === 'play' ? getCharacter(selectedId) : null
  const displayName = character?.name ?? '애호박'

  const { client, connected, others, seats, mySeatId } = useClubNet({
    enabled: phase === 'play',
    characterId: phase === 'play' ? selectedId : null,
    displayName,
  })

  const startTalk = useCallback(() => {
    if (!nearNpc || talking) return
    setTalking(true)
    setLineIndex(0)
  }, [nearNpc, talking])

  const advanceTalk = useCallback(() => {
    if (!nearNpc) {
      setTalking(false)
      return
    }
    if (lineIndex >= nearNpc.lines.length - 1) {
      setTalking(false)
      setLineIndex(0)
      return
    }
    setLineIndex((i) => i + 1)
  }, [nearNpc, lineIndex])

  const bookNearby = useCallback(async () => {
    if (!client || !nearSeat || bookingBusy) return
    setBookingBusy(true)
    try {
      const held = await client.holdSeat(nearSeat.id)
      if (!held?.ok) {
        setVoiceMsg(held?.reason ?? '예약 실패')
        return
      }
      const booked = await client.bookSeat(nearSeat.id)
      if (!booked?.ok) {
        setVoiceMsg(booked?.reason ?? '확정 실패')
        return
      }
      setVoiceMsg(`${nearSeat.label} 예약 완료`)
    } finally {
      setBookingBusy(false)
    }
  }, [client, nearSeat, bookingBusy])

  const leaveSeat = useCallback(async () => {
    if (!client || !mySeatId) return
    await client.releaseSeat(mySeatId)
    setVoiceMsg('자리에서 일어남')
  }, [client, mySeatId])

  const tryVoice = useCallback(async () => {
    if (!character) return
    const token = await fetchVoiceToken(crypto.randomUUID(), character.name)
    if (!token.configured) {
      setVoiceMsg('음성: LiveKit env 설정 후 연결 (지금은 소켓/좌석만)')
      await client?.toggleVoice(false)
      return
    }
    await client?.toggleVoice(true)
    setVoiceMsg('음성 토큰 발급됨 — LiveKit 클라이언트 연동 예정')
  }, [character, client])

  useEffect(() => {
    if (phase !== 'play') return
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyE' && !talking && nearNpc) {
        e.preventDefault()
        startTalk()
      } else if (e.code === 'KeyF' && !talking && nearSeat && !mySeatId) {
        e.preventDefault()
        void bookNearby()
      } else if (e.code === 'KeyG' && mySeatId) {
        e.preventDefault()
        void leaveSeat()
      } else if (talking && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE')) {
        e.preventDefault()
        advanceTalk()
      } else if (talking && e.code === 'Escape') {
        setTalking(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [
    phase,
    talking,
    nearNpc,
    nearSeat,
    mySeatId,
    startTalk,
    advanceTalk,
    bookNearby,
    leaveSeat,
  ])

  const setAxis = (axis: 'x' | 'z', value: number) => {
    setMoveInput((prev) => ({ ...prev, [axis]: value }))
  }

  return (
    <div className={`app is-${phase}`}>
      <div className="stage">
        <Experience
          phase={phase}
          character={character}
          npcs={NPCS}
          nearNpc={nearNpc}
          nearSeat={nearSeat}
          talking={talking}
          moveInput={moveInput}
          onNearNpc={setNearNpc}
          onNearSeat={setNearSeat}
          playerPosRef={playerPosRef}
          seats={seats}
          mySeatId={mySeatId}
          others={others}
          club={client}
        />
      </div>

      <div className="atmosphere" />

      {phase === 'gate' && (
        <main className="gate">
          <p className="gate-eyebrow">전국 어디에나 있던 그 이름</p>
          <h1 className="gate-brand">애호박 나이트</h1>
          <p className="gate-line">호박나이트를 아는 자만 입장한다.</p>
          <div className="gate-actions">
            <button type="button" className="gate-enter" onClick={() => setPhase('select')}>
              입장하기
            </button>
          </div>
        </main>
      )}

      {phase === 'select' && (
        <main className="select">
          <p className="select-eyebrow">캐릭터 선택</p>
          <h2 className="select-title">너는 어떤 애호박?</h2>
          <div className="select-grid">
            {PLAYABLE.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`select-card ${selectedId === c.id ? 'is-on' : ''}`}
                onClick={() => setSelectedId(c.id)}
              >
                <span
                  className="select-swatch"
                  style={{
                    background: `hsl(${c.hue * 360} 65% 48%)`,
                  }}
                />
                <span className="select-name">{c.name}</span>
                <span className="select-tag">{c.tagline}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="gate-enter"
            onClick={() => {
              setNearNpc(null)
              setNearSeat(null)
              setTalking(false)
              setPhase('play')
            }}
          >
            {getCharacter(selectedId).name}으로 입장
          </button>
        </main>
      )}

      {phase === 'play' && (
        <>
          <header className="hud">
            <p className="hud-brand">
              애호박 나이트
              <span className={`hud-dot ${connected ? 'on' : ''}`} />
            </p>
            <p className="hud-hint">
              WASD 이동 · E 대화 · F 좌석예약 · 온라인 {others.length}명
            </p>
          </header>

          <aside className="seat-panel">
            <p className="seat-panel-title">부킹</p>
            <ul className="seat-list">
              {seats.map((s) => (
                <li key={s.id} className={`seat-item status-${s.status}`}>
                  <span>{s.label}</span>
                  <span>
                    {s.id === mySeatId
                      ? '내 자리'
                      : s.status === 'open'
                        ? '가능'
                        : s.bookedByName ?? s.status}
                  </span>
                </li>
              ))}
            </ul>
            {nearSeat && !mySeatId && nearSeat.status === 'open' && (
              <button type="button" className="seat-book" disabled={bookingBusy} onClick={() => void bookNearby()}>
                {nearSeat.label} 예약 (F)
              </button>
            )}
            {mySeatId && (
              <button type="button" className="seat-book ghost" onClick={() => void leaveSeat()}>
                자리에서 일어나기 (G)
              </button>
            )}
            <button type="button" className="seat-book ghost" onClick={() => void tryVoice()}>
              음성 준비
            </button>
            {voiceMsg && <p className="seat-msg">{voiceMsg}</p>}
          </aside>

          <div className="pad" aria-label="이동">
            <button
              type="button"
              className="pad-btn"
              onPointerDown={() => setAxis('z', -1)}
              onPointerUp={() => setAxis('z', 0)}
              onPointerLeave={() => setAxis('z', 0)}
            >
              ↑
            </button>
            <div className="pad-row">
              <button
                type="button"
                className="pad-btn"
                onPointerDown={() => setAxis('x', -1)}
                onPointerUp={() => setAxis('x', 0)}
                onPointerLeave={() => setAxis('x', 0)}
              >
                ←
              </button>
              <button
                type="button"
                className="pad-btn"
                onPointerDown={() => setAxis('z', 1)}
                onPointerUp={() => setAxis('z', 0)}
                onPointerLeave={() => setAxis('z', 0)}
              >
                ↓
              </button>
              <button
                type="button"
                className="pad-btn"
                onPointerDown={() => setAxis('x', 1)}
                onPointerUp={() => setAxis('x', 0)}
                onPointerLeave={() => setAxis('x', 0)}
              >
                →
              </button>
            </div>
          </div>

          {nearNpc && !talking && (
            <button type="button" className="talk-fab" onClick={startTalk}>
              {nearNpc.name}와 말하기
            </button>
          )}

          {talking && nearNpc && (
            <div className="dialog" role="dialog" aria-modal="true">
              <p className="dialog-name">{nearNpc.name}</p>
              <p className="dialog-line">{nearNpc.lines[lineIndex]}</p>
              <button type="button" className="dialog-next" onClick={advanceTalk}>
                {lineIndex >= nearNpc.lines.length - 1 ? '닫기' : '다음'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
