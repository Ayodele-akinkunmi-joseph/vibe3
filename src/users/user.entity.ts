// src/users/user.entity.ts
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  UpdateDateColumn,
  OneToMany 
} from 'typeorm';
import { Video } from '../videos/video.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  fullname: string;

  @Column({ unique: true })
  email: string;

  @Column({ unique: true })
  phone: string;

  @Column()
  password: string;

  @Column({ unique: true, length: 10 })
  accountNumber: string;

  // ADD THESE BACK WITHOUT UNION TYPES
  @Column({ nullable: true })
  profilePicture: string; // NO "| null"
  
  @Column({ nullable: true })
  profilePictureUrl: string; // NO "| null"

  @Column({ type: 'varchar', length: 6, nullable: true })
  otp: string; // NO "| null"

  @Column({ type: 'datetime', nullable: true })
  otp_expiry: Date; // NO "| null"

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => Video, (video) => video.user)
  videos: Video[];
}