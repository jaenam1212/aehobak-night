import { Module } from '@nestjs/common';
import { ClubModule } from '../club/club.module';
import { ClubGateway } from './club.gateway';

@Module({
  imports: [ClubModule],
  providers: [ClubGateway],
})
export class PresenceModule {}
