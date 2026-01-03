// src/auth/dto/signup.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class SignupDto {
  @ApiProperty({ example: 'John Doe' })
  @IsNotEmpty()
  fullname: string;

  @ApiProperty({ example: 'john@mail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '09011122233' })
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'StrongPass123' })
  @MinLength(8)
  password: string;
  
  // Note: No accountNumber here - it's generated automatically
}