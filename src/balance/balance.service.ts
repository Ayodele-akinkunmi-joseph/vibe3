// src/balance/balance.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Balance } from './balance.entity';
import { Transaction, TransactionType, TransactionStatus } from './transaction.entity';
import { TopupDto } from './dto/topup.dto';
import { WithdrawDto } from './dto/withdraw.dto';
import { User } from '../users/user.entity';

@Injectable()
export class BalanceService {
  constructor(
    @InjectRepository(Balance)
    private balanceRepository: Repository<Balance>,
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private dataSource: DataSource,
  ) {}

  async getUserBalance(userId: number): Promise<Balance> {
    const balance = await this.balanceRepository.findOne({
      where: { userId },
    });

    if (!balance) {
      return this.createBalanceForUser(userId);
    }

    return balance;
  }

  async createBalanceForUser(userId: number): Promise<Balance> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const balance = this.balanceRepository.create({
      userId,
      amount: 0,
    });

    return await this.balanceRepository.save(balance);
  }

  async topupBalance(userId: number, topupDto: TopupDto): Promise<{ balance: Balance; transaction: Transaction }> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Get or create balance
      let balance = await this.balanceRepository.findOne({
        where: { userId },
      });

      if (!balance) {
        balance = await this.createBalanceForUser(userId);
      }

      // Create transaction record
      const transaction = this.transactionRepository.create({
        userId,
        balanceId: balance.id,
        amount: topupDto.amount,
        type: TransactionType.TOPUP,
        status: TransactionStatus.PENDING,
        reference: topupDto.reference,
        description: `Top-up of $${topupDto.amount}`,
      });

      await queryRunner.manager.save(transaction);

      // Update balance
      const currentAmount = typeof balance.amount === 'string' 
        ? parseFloat(balance.amount as string) 
        : balance.amount;
      
      balance.amount = currentAmount + topupDto.amount;
      await queryRunner.manager.save(balance);

      // Update transaction status
      transaction.status = TransactionStatus.COMPLETED;
      await queryRunner.manager.save(transaction);

      await queryRunner.commitTransaction();

      return { balance, transaction };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException(`Top-up failed: ${error.message}`);
    } finally {
      await queryRunner.release();
    }
  }

  async withdrawBalance(userId: number, withdrawDto: WithdrawDto): Promise<{ balance: Balance; transaction: Transaction }> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Get user's balance
      const balance = await this.balanceRepository.findOne({
        where: { userId },
      });

      if (!balance) {
        throw new NotFoundException('Balance not found');
      }

      // Check if user has sufficient balance
      const currentBalance = typeof balance.amount === 'string' 
        ? parseFloat(balance.amount as string) 
        : balance.amount;

      if (currentBalance < withdrawDto.amount) {
        throw new BadRequestException('Insufficient balance');
      }

      // Check minimum withdrawal amount
      if (withdrawDto.amount < 1) {
        throw new BadRequestException('Minimum withdrawal amount is $1');
      }

      // Create withdrawal transaction record
      const transaction = this.transactionRepository.create({
        userId,
        balanceId: balance.id,
        amount: withdrawDto.amount,
        type: TransactionType.WITHDRAWAL,
        status: TransactionStatus.PENDING,
        reference: withdrawDto.reference,
        description: `Withdrawal to ${withdrawDto.bankName} (${withdrawDto.accountNumber})`,
        metadata: {
          bankName: withdrawDto.bankName,
          accountNumber: withdrawDto.accountNumber,
          accountName: withdrawDto.accountName,
          reference: withdrawDto.reference,
          requestedAt: new Date(),
        },
      });

      await queryRunner.manager.save(transaction);

      // Deduct from balance
      balance.amount = currentBalance - withdrawDto.amount;
      await queryRunner.manager.save(balance);

      // Update transaction status to completed
      transaction.status = TransactionStatus.COMPLETED;
      await queryRunner.manager.save(transaction);

      await queryRunner.commitTransaction();

      return { balance, transaction };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      
      if (error instanceof BadRequestException || 
          error instanceof NotFoundException) {
        throw error;
      }
      
      throw new BadRequestException(`Withdrawal failed: ${error.message}`);
    } finally {
      await queryRunner.release();
    }
  }

  async getUserTransactions(userId: number, page = 1, limit = 10): Promise<{ transactions: Transaction[]; total: number }> {
    const [transactions, total] = await this.transactionRepository.findAndCount({
      where: { userId },
      relations: ['balance'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { transactions, total };
  }

  async getUserWithdrawals(userId: number, page = 1, limit = 10): Promise<{ transactions: Transaction[]; total: number }> {
    const [transactions, total] = await this.transactionRepository.findAndCount({
      where: { 
        userId, 
        type: TransactionType.WITHDRAWAL 
      },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { transactions, total };
  }

  // REMOVE processBankWithdrawal method for now
  // It has BankingService dependency which we don't have

  async getTransactionById(transactionId: string, userId: number): Promise<Transaction> {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId, userId },
      relations: ['balance'],
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }
}