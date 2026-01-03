// src/cloudinary/cloudinary.service.ts
import { Injectable, Inject } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

@Injectable()
export class CloudinaryService {
  constructor(@Inject('CLOUDINARY') private readonly cloudinary: any) {}

  // Upload video to Cloudinary
  async uploadVideo(file: Express.Multer.File, folder: string = 'videos'): Promise<any> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'video',
          folder: folder,
          format: 'mp4',
          chunk_size: 6000000, // 6MB chunks
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      const bufferStream = new Readable();
      bufferStream.push(file.buffer);
      bufferStream.push(null);
      bufferStream.pipe(uploadStream);
    });
  }

  // Upload image to Cloudinary
  async uploadImage(file: Express.Multer.File, folder: string = 'images'): Promise<any> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'image',
          folder: folder,
          format: 'auto',
          transformation: [
            { quality: 'auto:good' },
            { fetch_format: 'auto' }
          ]
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      const bufferStream = new Readable();
      bufferStream.push(file.buffer);
      bufferStream.push(null);
      bufferStream.pipe(uploadStream);
    });
  }

  // Upload profile picture
  async uploadProfilePicture(file: Express.Multer.File, userId: number): Promise<any> {
    return this.uploadImage(file, `profiles/${userId}`);
  }

  // Upload and optimize image with transformations
  async uploadOptimizedImage(
    file: Express.Multer.File, 
    folder: string = 'images',
    transformations: any[] = []
  ): Promise<any> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'image',
          folder: folder,
          transformation: [
            { quality: 'auto:best' },
            { fetch_format: 'auto' },
            ...transformations
          ]
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      const bufferStream = new Readable();
      bufferStream.push(file.buffer);
      bufferStream.push(null);
      bufferStream.pipe(uploadStream);
    });
  }

  // Get video by public ID
  async getVideo(publicId: string): Promise<any> {
    return cloudinary.api.resource(publicId, { resource_type: 'video' });
  }

  // Get image by public ID
  async getImage(publicId: string): Promise<any> {
    return cloudinary.api.resource(publicId, { resource_type: 'image' });
  }

  // Delete video
  async deleteVideo(publicId: string): Promise<any> {
    return cloudinary.uploader.destroy(publicId, { resource_type: 'video' });
  }

  // Delete image
  async deleteImage(publicId: string): Promise<any> {
    return cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  }

  // Generate signed URL for secure video access
  generateSignedUrl(publicId: string, expiresAt: number = 3600): string {
    return cloudinary.url(publicId, {
      resource_type: 'video',
      secure: true,
      sign_url: true,
      expires_at: Math.floor(Date.now() / 1000) + expiresAt,
    });
  }

  // Generate signed URL for image
  generateSignedImageUrl(publicId: string, expiresAt: number = 3600): string {
    return cloudinary.url(publicId, {
      secure: true,
      sign_url: true,
      expires_at: Math.floor(Date.now() / 1000) + expiresAt,
    });
  }

  // Generate thumbnail from video
  generateThumbnailUrl(publicId: string): string {
    return cloudinary.url(publicId, {
      resource_type: 'video',
      format: 'jpg',
      transformation: [
        { width: 400, height: 300, crop: 'fill' },
        { quality: 'auto' },
      ],
    });
  }

  // Generate optimized image URL with transformations
  generateOptimizedImageUrl(publicId: string, width?: number, height?: number): string {
    const transformations: any[] = [];
    
    if (width && height) {
      transformations.push({ width, height, crop: 'fill' });
    } else if (width) {
      transformations.push({ width, crop: 'scale' });
    } else if (height) {
      transformations.push({ height, crop: 'scale' });
    }
    
    transformations.push({ quality: 'auto:good' });
    
    return cloudinary.url(publicId, {
      transformation: transformations
    });
  }

  // Generate avatar/thumbnail for profile
  generateAvatarUrl(publicId: string, size: number = 150): string {
    return cloudinary.url(publicId, {
      transformation: [
        { width: size, height: size, crop: 'thumb', gravity: 'face' },
        { radius: 'max' },
        { quality: 'auto:good' }
      ]
    });
  }

  // ============ LIVE STREAMING SUPPORT ============

  // Generate URL for Agora recording (when saved to Cloudinary)
  generateAgoraRecordingUrl(channelName: string): string {
    const cloudName = this.cloudinary.config().cloud_name;
    return `https://res.cloudinary.com/${cloudName}/video/upload/live_recordings/${channelName}.mp4`;
  }

  // Upload Agora recording
  async uploadAgoraRecording(recordingBuffer: Buffer, channelName: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'video',
          folder: 'live_recordings',
          public_id: channelName,
          format: 'mp4',
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      const bufferStream = new Readable();
      bufferStream.push(recordingBuffer);
      bufferStream.push(null);
      bufferStream.pipe(uploadStream);
    });
  }

  // Generate HLS URL for live stream (if using Cloudinary Live)
  generateLiveStreamUrl(publicId: string): string {
    return cloudinary.url(publicId, {
      resource_type: 'video',
      streaming_profile: 'hd',
      format: 'm3u8',
    });
  }

  // Create live streaming profile (Cloudinary Live)
  async createLiveStreamingProfile(profileName: string): Promise<any> {
    try {
      return await cloudinary.api.create_streaming_profile(profileName, {
        display_name: profileName,
        representations: [
          {
            transformation: [
              { width: 1920, height: 1080, video_codec: 'h264', bit_rate: '2400k' }
            ]
          },
          {
            transformation: [
              { width: 1280, height: 720, video_codec: 'h264', bit_rate: '1200k' }
            ]
          },
          {
            transformation: [
              { width: 854, height: 480, video_codec: 'h264', bit_rate: '800k' }
            ]
          }
        ]
      });
    } catch (error) {
      console.error('Error creating streaming profile:', error);
      throw error;
    }
  }
}