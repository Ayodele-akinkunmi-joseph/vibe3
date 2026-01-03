// src/auth/auth.service.ts
import { Injectable, BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { SignupDto } from './dto/signup.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import * as nodemailer from 'nodemailer';
import { AccountNumberGenerator } from './utils/account-number-generator';

@Injectable()
export class AuthService {
  private transporter: nodemailer.Transporter;
  private accountNumberGenerator: AccountNumberGenerator;

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private config: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.config.get('EMAIL_HOST'),
      port: Number(this.config.get('EMAIL_PORT')),
      secure: false,
      auth: {
        user: this.config.get('EMAIL_USER'),
        pass: this.config.get('EMAIL_PASS'),
      },
    });
    
    this.accountNumberGenerator = new AccountNumberGenerator();
  }

  // ========================= SIGNUP =========================
  async signup(dto: SignupDto) {
    const { email, phone, password, fullname } = dto;

    // Check if user exists
    const exists = await this.userRepository.findOne({ where: [{ email }, { phone }] });
    if (exists) throw new BadRequestException('Email or phone already registered');

    // Generate unique account number
    const accountNumber = await this.accountNumberGenerator.generateUniqueAccountNumber(this.userRepository);

    // Hash password
    const hash = await bcrypt.hash(password, 12);
    
    // Create user with account number
    const user = this.userRepository.create({
      fullname,
      email,
      phone,
      password: hash,
      accountNumber, // Add the generated account number
    });
    
    await this.userRepository.save(user);

    // Return success response with account number
    return {
      message: 'Account created successfully',
      accountNumber: user.accountNumber,
      user: {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        phone: user.phone,
        accountNumber: user.accountNumber,
        created_at: user.created_at,
      }
    };
  }

  // ========================= SIGNIN =========================
  async signin(email: string, password: string) {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) throw new NotFoundException('User not found');

    const match = await bcrypt.compare(password, user.password);
    if (!match) throw new UnauthorizedException('Invalid credentials');

    const jwtSecret = this.config.get<string>('JWT_SECRET');
    if (!jwtSecret) throw new Error('JWT_SECRET not set in environment');

    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email,
        accountNumber: user.accountNumber 
      }, 
      jwtSecret, 
      {
        expiresIn: this.config.get('JWT_EXPIRES') || '1d',
      }
    );

    return { 
      token,
      user: {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        accountNumber: user.accountNumber,
      }
    };
  }

  // ========================= FORGOT PASSWORD =========================
  async sendOtp(email: string) {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) throw new NotFoundException('User not found');

    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + Number(this.config.get('OTP_EXPIRY_MINUTES') || 10));

    user.otp = otp;
    user.otp_expiry = expiry;
    await this.userRepository.save(user);

    await this.transporter.sendMail({
      from: `"Vibenpay" <${this.config.get('EMAIL_USER')}>`,
      to: email,
      subject: 'Your OTP Code',
      text: `Your OTP code is ${otp}. It expires in ${this.config.get('OTP_EXPIRY_MINUTES') || 10} minutes.`,
    });

    return { message: 'OTP sent to email' };
  }

  // ========================= VERIFY OTP & RESET PASSWORD =========================
// In auth.service.ts, fix the verifyOtp method:
async verifyOtp(email: string, otp: string, newPassword: string) {
  const user = await this.userRepository.findOne({ where: { email } });
  if (!user) throw new NotFoundException('User not found');

  if (!user.otp || user.otp !== otp) throw new UnauthorizedException('Invalid OTP');
  if (!user.otp_expiry || user.otp_expiry < new Date()) throw new UnauthorizedException('OTP expired');

  // Hash new password before saving
  user.password = await bcrypt.hash(newPassword, 12);
  
  // FIX: Add type assertions for null assignments
  user.otp = null as any;
  user.otp_expiry = null as any;

  await this.userRepository.save(user);

  return { message: 'Password reset successfully' };
}

  // ========================= UPDATE USER INFO =========================
  async updateUser(userId: number, dto: UpdateUserDto) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // If updating email or phone, check for uniqueness
    if (dto.email && dto.email !== user.email) {
      const emailExists = await this.userRepository.findOne({ where: { email: dto.email } });
      if (emailExists) throw new BadRequestException('Email already in use');
    }

    if (dto.phone && dto.phone !== user.phone) {
      const phoneExists = await this.userRepository.findOne({ where: { phone: dto.phone } });
      if (phoneExists) throw new BadRequestException('Phone number already in use');
    }

    Object.assign(user, dto); // update only provided fields
    await this.userRepository.save(user);

    return { 
      message: 'User info updated successfully',
      user: {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        phone: user.phone,
        accountNumber: user.accountNumber,
        updated_at: user.updated_at,
      }
    };
  }

  // ========================= DELETE USER =========================
  async deleteUser(userId: number) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    await this.userRepository.remove(user);
    return { message: 'User account deleted successfully' };
  }

  // Optional: Add a method to get user profile including account number
  async getProfile(userId: number) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return {
      id: user.id,
      fullname: user.fullname,
      email: user.email,
      phone: user.phone,
      accountNumber: user.accountNumber,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };
  }
}