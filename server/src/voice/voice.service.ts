import { Injectable } from '@nestjs/common';
import { AccessToken } from 'livekit-server-sdk';

@Injectable()
export class VoiceService {
  status() {
    const configured = Boolean(
      process.env.LIVEKIT_API_KEY &&
        process.env.LIVEKIT_API_SECRET &&
        process.env.LIVEKIT_URL,
    );
    return {
      configured,
      url: process.env.LIVEKIT_URL ?? null,
      provider: 'livekit',
      note: configured
        ? 'LiveKit 준비됨'
        : 'LIVEKIT_URL / LIVEKIT_API_KEY / LIVEKIT_API_SECRET 설정 필요. 지금은 더미 토큰.',
    };
  }

  async createToken(input: {
    roomId: string;
    identity: string;
    name?: string;
    canPublish?: boolean;
  }) {
    const configured = Boolean(
      process.env.LIVEKIT_API_KEY &&
        process.env.LIVEKIT_API_SECRET &&
        process.env.LIVEKIT_URL,
    );

    if (!configured) {
      return {
        configured: false,
        token: null,
        url: null,
        roomName: `aehobak-${input.roomId}`,
        message: 'LiveKit 미설정 — 소켓 멀티플레이/좌석은 동작, 음성은 env 설정 후 연결',
      };
    }

    const at = new AccessToken(
      process.env.LIVEKIT_API_KEY!,
      process.env.LIVEKIT_API_SECRET!,
      {
        identity: input.identity,
        name: input.name ?? input.identity,
        ttl: '2h',
      },
    );

    at.addGrant({
      roomJoin: true,
      room: `aehobak-${input.roomId}`,
      canPublish: input.canPublish ?? true,
      canSubscribe: true,
    });

    const token = await at.toJwt();
    return {
      configured: true,
      token,
      url: process.env.LIVEKIT_URL,
      roomName: `aehobak-${input.roomId}`,
    };
  }
}
