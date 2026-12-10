import type { TransactionType } from '@prisma/client';

export class TransactionResponseDto {
  id!: string;
  description!: string;
  amount!: number;
  type!: TransactionType;
  date!: string;
  category!: { id: string; name: string };
  createdAt!: string;
  updatedAt!: string;
}
