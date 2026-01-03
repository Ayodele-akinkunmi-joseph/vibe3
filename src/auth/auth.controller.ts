// src/auth/auth.controller.ts
import { Controller, Post, Put, Delete, Body, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { SigninDto } from './dto/signin.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard'; // Use your custom guard
import { Public } from './decorators/public.decorator'; // Import Public decorator

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public() // ← ADD THIS
  @Post('signup')
  signup(@Body() dto: SignupDto) {
    return this.authService.signup(dto);
  }

  @Public() // ← ADD THIS
  @Post('signin')
  signin(@Body() dto: SigninDto) {
    return this.authService.signin(dto.email, dto.password);
  }

  @Public() // ← ADD THIS (forgot password should be public)
  @Post('forgot-password')
  sendOtp(@Body() dto: ForgotPasswordDto) {
    return this.authService.sendOtp(dto.email);
  }

  @Public() // ← ADD THIS (verify OTP should be public)
  @Post('verify-otp')
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto.email, dto.otp, dto.newPassword);
  }

  // These routes are already protected by the global guard
  @Put('update')
  updateUser(@Req() req, @Body() dto: UpdateUserDto) {
    return this.authService.updateUser(req.user.id, dto);
  }

  @Delete('delete')
  deleteUser(@Req() req) {
    return this.authService.deleteUser(req.user.id);
  }
}