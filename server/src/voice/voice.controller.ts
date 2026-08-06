import { Body, Controller, Post } from '@nestjs/common';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { VoiceService } from './voice.service';

class VoiceTokenDto {
  @IsString()
  roomId!: string;

  @IsString()
  identity!: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsBoolean()
  canPublish?: boolean;
}

@Controller('voice')
export class VoiceController {
  constructor(private readonly voice: VoiceService) {}

  @Post('token')
  token(@Body() body: VoiceTokenDto) {
    return this.voice.createToken(body);
  }

  @Post('status')
  status() {
    return this.voice.status();
  }
}
