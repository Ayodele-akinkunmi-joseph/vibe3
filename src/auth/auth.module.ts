// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from '../users/user.entity';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AccountNumberGenerator } from './utils/account-number-generator';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([User]),
  ],
  providers: [
    AuthService,
    JwtStrategy,
    JwtAuthGuard,
    AccountNumberGenerator, // Add this
  ],
  controllers: [AuthController],
  exports: [JwtAuthGuard, AccountNumberGenerator], // Export if needed
})
export class AuthModule {}