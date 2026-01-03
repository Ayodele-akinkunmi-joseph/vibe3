// src/videos/video.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

@Entity('videos')
export class Video {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

@Column({ type: 'text', nullable: true, default: '' })
  description: string;

  @Column()
  cloudinaryPublicId: string;

  @Column()
  cloudinaryUrl: string;

  @Column()
  thumbnailUrl: string;

  @Column({ default: 0 })
  duration: number;

  @Column({ default: 0 })
  views: number;

  @Column({ default: 0 })
  likes: number;

  @Column({ default: false })
  isLive: boolean;

  @Column({ nullable: true })
  streamId: string;

  @Column({ default: false })
  isArchived: boolean;

  @ManyToOne(() => User, (user) => user.videos)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}