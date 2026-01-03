// src/balance/controllers/balance.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query, 
  UseGuards, 
  ParseIntPipe, 
  Req,
  NotFoundException // ← ADD THIS IMPORT
} from '@nestjs/common';
import { BalanceService } from './balance.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TopupDto } from './dto/topup.dto';
import { WithdrawDto } from './dto/withdraw.dto';

@Controller('finance')
@UseGuards(JwtAuthGuard)
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @Get('balance')
  async getBalance(@Req() req) {
    const balance = await this.balanceService.getUserBalance(req.user.id);
    
    return {
      success: true,
      data: {
        userId: req.user.id,
        balance: Number(balance.amount),
        currency: 'USD',
        lastUpdated: balance.updatedAt,
      }
    };
  }

  @Post('topup')
  async topup(
    @Req() req,
    @Body() topupDto: TopupDto,
  ) {
    const result = await this.balanceService.topupBalance(req.user.id, topupDto);

    return {
      success: true,
      message: 'Top-up successful',
      data: {
        newBalance: Number(result.balance.amount),
        transaction: {
          id: result.transaction.id,
          amount: Number(result.transaction.amount),
          type: result.transaction.type,
          status: result.transaction.status,
          reference: result.transaction.reference,
          description: result.transaction.description,
          createdAt: result.transaction.createdAt,
        },
      }
    };
  }

  @Post('withdraw')
  async withdraw(
    @Req() req,
    @Body() withdrawDto: WithdrawDto,
  ) {
    const result = await this.balanceService.withdrawBalance(req.user.id, withdrawDto);

    return {
      success: true,
      message: 'Withdrawal successful',
      data: {
        newBalance: Number(result.balance.amount),
        transaction: {
          id: result.transaction.id,
          amount: Number(result.transaction.amount),
          type: result.transaction.type,
          status: result.transaction.status,
          reference: result.transaction.reference,
          description: result.transaction.description,
          metadata: result.transaction.metadata,
          createdAt: result.transaction.createdAt,
        },
      }
    };
  }

  @Get('withdrawals')
  async getWithdrawals(
    @Req() req,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
  ) {
    const result = await this.balanceService.getUserWithdrawals(req.user.id, page, limit);

    return {
      success: true,
      data: result.transactions.map(transaction => ({
        id: transaction.id,
        amount: Number(transaction.amount),
        type: transaction.type,
        status: transaction.status,
        reference: transaction.reference,
        description: transaction.description,
        metadata: transaction.metadata,
        createdAt: transaction.createdAt,
      })),
      meta: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    };
  }

  @Get('transactions')
  async getTransactions(
    @Req() req,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
  ) {
    const result = await this.balanceService.getUserTransactions(req.user.id, page, limit);

    return {
      success: true,
      data: result.transactions.map(transaction => ({
        id: transaction.id,
        amount: Number(transaction.amount),
        type: transaction.type,
        status: transaction.status,
        reference: transaction.reference,
        description: transaction.description,
        metadata: transaction.metadata,
        createdAt: transaction.createdAt,
      })),
      meta: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    };
  }

  @Get('transactions/:id')
  async getTransaction(
    @Req() req,
    @Param('id') transactionId: string,
  ) {
    const transaction = await this.balanceService.getTransactionById(transactionId, req.user.id);

    return {
      success: true,
      data: {
        id: transaction.id,
        amount: Number(transaction.amount),
        type: transaction.type,
        status: transaction.status,
        reference: transaction.reference,
        description: transaction.description,
        metadata: transaction.metadata,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
      },
    };
  }

  @Get('withdrawals/:id')
  async getWithdrawal(
    @Req() req,
    @Param('id') transactionId: string,
  ) {
    const transaction = await this.balanceService.getTransactionById(transactionId, req.user.id);

    // Verify it's a withdrawal
    if (transaction.type !== 'withdrawal') {
      throw new NotFoundException('Withdrawal transaction not found');
    }

    return {
      success: true,
      data: {
        id: transaction.id,
        amount: Number(transaction.amount),
        type: transaction.type,
        status: transaction.status,
        reference: transaction.reference,
        description: transaction.description,
        metadata: transaction.metadata,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
      },
    };
  }
}