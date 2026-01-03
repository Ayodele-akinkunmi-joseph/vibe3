// src/profile/profile.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  // Upload profile picture
  async uploadProfilePicture(
    userId: number,
    file: Express.Multer.File,
  ): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Delete old profile picture if exists
    if (user.profilePicture) {
      await this.cloudinaryService.deleteImage(user.profilePicture);
    }

    // Upload new profile picture
    const uploadResult = await this.cloudinaryService.uploadProfilePicture(file, userId);
    
    // Update user with new profile picture
    user.profilePicture = uploadResult.public_id;
    user.profilePictureUrl = this.cloudinaryService.generateAvatarUrl(uploadResult.public_id);

    return await this.userRepository.save(user);
  }

  // Get user profile with optimized image URLs
  async getProfile(userId: number): Promise<any> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const profile = {
      id: user.id,
      fullname: user.fullname,
      email: user.email,
      phone: user.phone,
      accountNumber: user.accountNumber,
      profilePicture: user.profilePictureUrl || null,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
    };

    return profile;
  }

  // Update profile information
  async updateProfile(
    userId: number,
    updateData: { fullname?: string; phone?: string },
  ): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update fields
    if (updateData.fullname) user.fullname = updateData.fullname;
    if (updateData.phone) user.phone = updateData.phone;

    return await this.userRepository.save(user);
  }

  // Delete profile picture
  async deleteProfilePicture(userId: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.profilePicture) {
      await this.cloudinaryService.deleteImage(user.profilePicture);
      // FIX: Add type assertions for null assignments
      user.profilePicture = null as any;
      user.profilePictureUrl = null as any;
    }

    return await this.userRepository.save(user);
  }

  // Upload cover photo or other images
  async uploadImage(
    userId: number,
    file: Express.Multer.File,
    folder: string = 'user_uploads',
    transformations?: any[],
  ): Promise<{ url: string; publicId: string }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const uploadResult = await this.cloudinaryService.uploadOptimizedImage(
      file,
      `${folder}/${userId}`,
      transformations,
    );

    return {
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
    };
  }
}