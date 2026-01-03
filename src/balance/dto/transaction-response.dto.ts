export class TransactionResponseDto {
  id: string;
  amount: number;
  type: string;
  status: string;
  reference: string;
  description: string;
  createdAt: Date;
}