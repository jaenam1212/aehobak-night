import { Module } from '@nestjs/common';
import { ClubModule } from './club/club.module';
import { PresenceModule } from './presence/presence.module';
import { VoiceModule } from './voice/voice.module';

@Module({
  imports: [ClubModule, PresenceModule, VoiceModule],
})
export class AppModule {}
