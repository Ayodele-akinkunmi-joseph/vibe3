// src/videos/videos.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Video } from './video.entity';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { StreamChat } from 'stream-chat';
import { ConfigService } from '@nestjs/config';
import { RtcTokenBuilder, RtcRole } from 'agora-access-token';

@Injectable()
export class VideosService {
  private streamClient: StreamChat | null = null;

  constructor(
    @InjectRepository(Video)
    private readonly videoRepository: Repository<Video>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly configService: ConfigService,
  ) {
    // Initialize Stream Chat for live chat
    const apiKey = this.configService.get('STREAM_API_KEY');
    const apiSecret = this.configService.get('STREAM_API_SECRET');
    if (apiKey && apiSecret) {
      this.streamClient = StreamChat.getInstance(apiKey, apiSecret);
    }
  }

  // Upload a video
  async uploadVideo(
    userId: number,
    file: Express.Multer.File,
    title: string,
    description?: string,
  ): Promise<Video> {
    if (!file.mimetype.startsWith('video/')) {
      throw new BadRequestException('File must be a video');
    }

    // Upload to Cloudinary
    const uploadResult = await this.cloudinaryService.uploadVideo(file);

    // Create video record
    const video = this.videoRepository.create({
      title,
      description,
      cloudinaryPublicId: uploadResult.public_id,
      cloudinaryUrl: uploadResult.secure_url,
      thumbnailUrl: this.cloudinaryService.generateThumbnailUrl(
        uploadResult.public_id,
      ),
      duration: Math.floor(uploadResult.duration || 0),
      userId,
    });

    return await this.videoRepository.save(video);
  }

  // Get all videos
  async getAllVideos(page: number = 1, limit: number = 10): Promise<{ videos: Video[]; total: number }> {
    const [videos, total] = await this.videoRepository.findAndCount({
      where: { isLive: false },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['user'],
    });

    return { videos, total };
  }

  // Get single video
  async getVideo(id: number): Promise<Video> {
    const video = await this.videoRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!video) {
      throw new NotFoundException('Video not found');
    }

    // Increment view count
    video.views += 1;
    await this.videoRepository.save(video);

    return video;
  }

  // Get user's videos
  async getUserVideos(userId: number): Promise<Video[]> {
    return await this.videoRepository.find({
      where: { userId, isLive: false },
      order: { createdAt: 'DESC' },
    });
  }

  // Delete video
  async deleteVideo(userId: number, videoId: number): Promise<void> {
    const video = await this.videoRepository.findOne({
      where: { id: videoId, userId },
    });

    if (!video) {
      throw new NotFoundException('Video not found');
    }

    // Delete from Cloudinary
    await this.cloudinaryService.deleteVideo(video.cloudinaryPublicId);

    // Delete from database
    await this.videoRepository.remove(video);
  }

  // ============ LIVE STREAMING WITH AGORA + GETSTREAM ============

  // Generate Agora token
  private generateAgoraToken(channelName: string, userId: number): string {
    const appId = this.configService.get('AGORA_APP_ID');
    const appCertificate = this.configService.get('AGORA_APP_CERTIFICATE');
    
    if (!appId || !appCertificate) {
      throw new BadRequestException('Agora credentials not configured');
    }

    const role = RtcRole.PUBLISHER;
    const expirationTimeInSeconds = 3600; // 1 hour
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    const token = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      userId,
      role,
      privilegeExpiredTs,
    );

    return token;
  }

  // Generate unique channel name
  private generateChannelName(userId: number): string {
    return `live_${userId}_${Date.now()}`;
  }

  // Create a live stream with Agora (video) and GetStream (chat)
  async createLiveStream(
    userId: number, 
    title: string, 
    description?: string
  ): Promise<{ 
    video: Video; 
    agoraInfo: {
      appId: string;
      channel: string;
      token: string;
      uid: number;
    };
    streamInfo?: {
      channelId: string;
      userToken: string;
      apiKey: string;
    };
  }> {
    // 1. Generate Agora channel and token
    const channelName = this.generateChannelName(userId);
    const agoraToken = this.generateAgoraToken(channelName, userId);
    const appId = this.configService.get('AGORA_APP_ID');

    // 2. Create video record
    const video = this.videoRepository.create({
      title,
      description,
      isLive: true,
      streamId: channelName,
      userId,
      cloudinaryPublicId: channelName,
      cloudinaryUrl: '', // Will be set when recording saves
      thumbnailUrl: '',
    });

    const savedVideo = await this.videoRepository.save(video);

    // 3. Setup GetStream chat if configured
    let streamInfo = null;
    if (this.streamClient) {
      try {
        // Create channel with minimal data using type assertion
        const channelData = {
          created_by_id: userId.toString(),
        } as any; // Bypass TypeScript strict checking
        
        // Create the channel
        const channel = this.streamClient.channel('livestream', channelName, channelData);
        await channel.create();
        
        // Use custom fields instead of 'topic' which doesn't exist
        await channel.update({
          custom_fields: { stream_title: title }
        } as any);
        
        // Add creator as member
        await channel.addMembers([userId.toString()]);
        
        // Generate user token for chat
        const userToken = this.streamClient.createToken(userId.toString());
        const streamApiKey = this.configService.get('STREAM_API_KEY');

        streamInfo = {
          channelId: channelName,
          userToken,
          apiKey: streamApiKey,
        };
      } catch (error) {
        console.error('Failed to setup Stream chat:', error);
        // Continue without chat - video will still work
      }
    }

    return {
      video: savedVideo,
      agoraInfo: {
        appId,
        channel: channelName,
        token: agoraToken,
        uid: userId,
      },
      streamInfo,
    };
  }

  // End a live stream
  async endLiveStream(userId: number, videoId: number, recordingUrl?: string): Promise<Video> {
    const video = await this.videoRepository.findOne({
      where: { id: videoId, userId, isLive: true },
    });

    if (!video) {
      throw new NotFoundException('Live stream not found');
    }

    video.isLive = false;
    video.isArchived = true;

    // If recording URL is provided (save to Cloudinary for replay)
    if (recordingUrl) {
      video.cloudinaryUrl = recordingUrl;
      // Generate thumbnail from recording
      video.thumbnailUrl = this.cloudinaryService.generateThumbnailUrl(video.streamId);
    }

    return await this.videoRepository.save(video);
  }

  // Get active live streams
  async getLiveStreams(): Promise<Video[]> {
    return await this.videoRepository.find({
      where: { isLive: true },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  // Generate Agora token for viewer
  async generateViewerToken(channelName: string, userId: number): Promise<string> {
    const appId = this.configService.get('AGORA_APP_ID');
    const appCertificate = this.configService.get('AGORA_APP_CERTIFICATE');
    
    if (!appId || !appCertificate) {
      throw new BadRequestException('Agora credentials not configured');
    }

    const role = RtcRole.SUBSCRIBER; // Viewer role
    const expirationTimeInSeconds = 3600;
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    const token = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      userId,
      role,
      privilegeExpiredTs,
    );

    return token;
  }

  // Generate GetStream token for chat
  async generateChatToken(userId: number): Promise<{ token: string; apiKey: string }> {
    if (!this.streamClient) {
      throw new BadRequestException('Stream chat not configured');
    }

    const token = this.streamClient.createToken(userId.toString());
    const apiKey = this.configService.get('STREAM_API_KEY');

    return { token, apiKey };
  }

  // Join chat channel
  async joinChatChannel(channelName: string, userId: number, userName: string): Promise<any> {
    if (!this.streamClient) {
      throw new BadRequestException('Stream chat not configured');
    }

    const channel = this.streamClient.channel('livestream', channelName);
    
    // Add user to channel
    await channel.addMembers([userId.toString()]);
    
    return {
      channelId: channel.id,
      success: true,
    };
  }
}