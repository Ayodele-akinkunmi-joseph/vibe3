// src/profile/profile.controller.ts
import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Body,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProfileService } from './profile.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  // Get user profile
  @Get()
  async getProfile(@Req() req) {
    return this.profileService.getProfile(req.user.id);
  }

  // Upload profile picture
  @Post('picture')
  @UseInterceptors(FileInterceptor('picture'))
  async uploadProfilePicture(
    @Req() req,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.profileService.uploadProfilePicture(req.user.id, file);
  }

  // Delete profile picture
  @Delete('picture')
  async deleteProfilePicture(@Req() req) {
    return this.profileService.deleteProfilePicture(req.user.id);
  }

  // Update profile information
  @Put()
  async updateProfile(
    @Req() req,
    @Body() updateData: { fullname?: string; phone?: string },
  ) {
    return this.profileService.updateProfile(req.user.id, updateData);
  }

  // Upload general image (for posts, etc.)
  @Post('upload-image')
  @UseInterceptors(FileInterceptor('image'))
  async uploadImage(
    @Req() req,
    @UploadedFile() file: Express.Multer.File,
    @Body('folder') folder?: string,
  ) {
    return this.profileService.uploadImage(
      req.user.id,
      file,
      folder || 'user_uploads',
    );
  }
}