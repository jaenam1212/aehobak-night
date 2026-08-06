import { Controller, Get, Param } from '@nestjs/common';
import { ClubService } from './club.service';

@Controller('club')
export class ClubController {
  constructor(private readonly club: ClubService) {}

  @Get(':roomId/snapshot')
  snapshot(@Param('roomId') roomId: string) {
    return this.club.snapshot(roomId);
  }

  @Get(':roomId/seats')
  seats(@Param('roomId') roomId: string) {
    return this.club.listSeats(roomId);
  }
}
