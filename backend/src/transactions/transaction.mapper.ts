import type { Category, Transaction } from '@prisma/client';
import { formatDateOnly } from '../common/utils/date.util';
import { TransactionResponseDto } from './dto/transaction-response.dto';

export type TransactionWithCategory = Transaction & { category: Category };

export function toTransactionResponse(
  transaction: TransactionWithCategory,
): TransactionResponseDto {
  return {
    id: transaction.id,
    description: transaction.description,
    amount: transaction.amount.toNumber(),
    type: transaction.type,
    date: formatDateOnly(transaction.date),
    category: { id: transaction.category.id, name: transaction.category.name },
    createdAt: transaction.createdAt.toISOString(),
    updatedAt: transaction.updatedAt.toISOString(),
  };
}
