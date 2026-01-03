// src/auth/utils/account-number-generator.ts
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../users/user.entity';

@Injectable()
export class AccountNumberGenerator {
  async generateUniqueAccountNumber(userRepository: Repository<User>): Promise<string> {
    let accountNumber: string = '';
    let isUnique = false;

    // Keep generating until we get a unique account number
    while (!isUnique) {
      // Generate a 10-digit account number (starting with 2 for identification)
      accountNumber = '2' + Math.floor(100000000 + Math.random() * 900000000).toString();
      
      // Check if this account number already exists
      const existingUser = await userRepository.findOne({
        where: { accountNumber }
      });
      
      if (!existingUser) {
        isUnique = true;
      }
    }

    return accountNumber;
  }

  // Alternative method if you want more control over format
  generateAccountNumber(): string {
    // Format: First digit (2 for user accounts) + 9 random digits
    const randomPart = Math.floor(100000000 + Math.random() * 900000000).toString();
    return `2${randomPart}`;
  }
}