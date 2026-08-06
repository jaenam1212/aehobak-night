# 애호박 나이트

전국에 깔려 있던 그 **호박나이트**의 애호박 버전.
Three.js 클럽 + NestJS 멀티플레이/좌석 부킹 (+ LiveKit 음성 준비).

## 구조

- `/` — Vite + React + R3F 프론트
- `/server` — NestJS (Socket.IO 프레즌스, 좌석 부킹, LiveKit 토큰)

## 실행

```bash
npm install
npm --prefix server install
npm run dev
```

- 웹: http://localhost:5173 (또는 5174)
- API/소켓: http://localhost:3001
- 네임스페이스: `/club`

## 조작

- WASD 이동
- E NPC 대화
- F 근처 좌석 예약 / G 일어나기
- 우측 패널에서 부킹 현황 확인

## 음성 (LiveKit)

`server/.env.example` 참고해 `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` 설정.
미설정이어도 온라인 이동·좌석 예약은 동작한다.
