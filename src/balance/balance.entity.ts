
// import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn } from 'typeorm';
// import { User } from '../users/user.entity';

// @Entity('balances')
// export class Balance {
//   @PrimaryGeneratedColumn()
//   id: number;

//   @OneToOne(() => User, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'user_id' })
//   user: User;

//   @Column({ name: 'user_id', unique: true })
//   userId: number;

//   @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.00 })
//   amount: number;

//   @CreateDateColumn({ name: 'created_at' })
//   createdAt: Date;

//   @UpdateDateColumn({ name: 'updated_at' })
//   updatedAt: Date;
// }





import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';

@Entity('balances')
export class Balance {
  @PrimaryGeneratedColumn()
  id: number;


  @Column({ name: 'user_id', unique: true })
  userId: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.00 })
  amount: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}