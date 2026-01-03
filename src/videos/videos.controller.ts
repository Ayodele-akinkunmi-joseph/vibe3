// src/videos/videos.controller.ts
import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Query,
  Body,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { VideosService } from './videos.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('videos')
@UseGuards(JwtAuthGuard)
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  // Upload video
  @Post('upload')
  @UseInterceptors(FileInterceptor('video'))
  async uploadVideo(
    @Req() req,
    @UploadedFile() file: Express.Multer.File,
    @Body('title') title: string,
    @Body('description') description?: string,
  ) {
    return this.videosService.uploadVideo(req.user.id, file, title, description);
  }

  // Get all videos (paginated)
  @Get()
  async getAllVideos(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.videosService.getAllVideos(page, limit);
  }

  // Get single video
  @Get(':id')
  async getVideo(@Param('id') id: number) {
    return this.videosService.getVideo(id);
  }

  // Get user's videos
  @Get('user/:userId')
  async getUserVideos(@Param('userId') userId: number) {
    return this.videosService.getUserVideos(userId);
  }

  // Delete video
  @Delete(':id')
  async deleteVideo(@Req() req, @Param('id') id: number) {
    return this.videosService.deleteVideo(req.user.id, id);
  }

  // ============ LIVE STREAMING (AGORA + GETSTREAM) ============

  // Create live stream with Agora (video) and GetStream (chat)
  @Post('live/create')
  async createLiveStream(
    @Req() req,
    @Body('title') title: string,
    @Body('description') description?: string,
  ) {
    return this.videosService.createLiveStream(req.user.id, title, description);
  }

  // End live stream
  @Post('live/:id/end')
  async endLiveStream(
    @Req() req,
    @Param('id') id: number,
    @Body('recordingUrl') recordingUrl?: string,
  ) {
    return this.videosService.endLiveStream(req.user.id, id, recordingUrl);
  }

  // Get active live streams
  @Get('live/active')
  async getLiveStreams() {
    return this.videosService.getLiveStreams();
  }

  // Get Agora token for viewer (video streaming)
  @Get('live/:channelName/token')
  async getViewerToken(
    @Req() req,
    @Param('channelName') channelName: string,
  ) {
    return this.videosService.generateViewerToken(channelName, req.user.id);
  }

  // Get GetStream chat token
  @Get('chat/token')
  async getChatToken(@Req() req) {
    return this.videosService.generateChatToken(req.user.id);
  }

  // Join chat channel
  @Post('chat/:channelName/join')
  async joinChatChannel(
    @Req() req,
    @Param('channelName') channelName: string,
    @Body('userName') userName: string,
  ) {
    return this.videosService.joinChatChannel(channelName, req.user.id, userName);
  }

  // Get Agora app ID (for frontend initialization)
  @Get('agora/app-id')
  async getAgoraAppId() {
    // This would typically come from config
    return { 
      appId: process.env.AGORA_APP_ID,
      hasAppId: !!process.env.AGORA_APP_ID 
    };
  }

  // Test endpoint to check live streaming configuration
  @Get('live/config-check')
  async checkLiveConfig() {
    const hasAgora = !!process.env.AGORA_APP_ID && !!process.env.AGORA_APP_CERTIFICATE;
    const hasStream = !!process.env.STREAM_API_KEY && !!process.env.STREAM_API_SECRET;
    
    return {
      agoraConfigured: hasAgora,
      streamConfigured: hasStream,
      message: hasAgora && hasStream 
        ? 'Live streaming fully configured' 
        : 'Missing configuration. Check .env file',
      missing: {
        agoraAppId: !process.env.AGORA_APP_ID,
        agoraCertificate: !process.env.AGORA_APP_CERTIFICATE,
        streamApiKey: !process.env.STREAM_API_KEY,
        streamSecret: !process.env.STREAM_API_SECRET,
      }
    };
  }
}