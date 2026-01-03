// typeorm.datasource.ts
import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from './src/users/user.entity';
import { Balance } from './src/balance/balance.entity';
import { Transaction } from './src/balance/transaction.entity';
import { Video } from './src/videos/video.entity';

config();

export default new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  entities: [
    User,
    Balance,
    Transaction,
    Video,
  ],
  migrations: ['./src/migrations/*.ts'],
  synchronize: false,
  logging: true,
});