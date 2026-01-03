
// src/videos/dto/create-live-stream.dto.ts
import { IsString, IsOptional, MaxLength } from 'class-validator';

export class CreateLiveStreamDto {
  @IsString()
  @MaxLength(100)
  title: string;

  @IsString()
  @MaxLength(500)
  description?: string;
}