import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CategoriesService } from '../categories/categories.service';
import { Paginated } from '../common/interfaces/paginated.interface';
import { buildDateFilter, toDateOnly } from '../common/utils/date.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { ListTransactionsQueryDto } from './dto/list-transactions-query.dto';
import { TransactionResponseDto } from './dto/transaction-response.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import {
  TransactionWithCategory,
  toTransactionResponse,
} from './transaction.mapper';

@Injectable()
export class TransactionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly categoriesService: CategoriesService,
  ) {}

  async findAll(
    userId: string,
    query: ListTransactionsQueryDto,
  ): Promise<Paginated<TransactionResponseDto>> {
    const { page, limit, type, categoryId } = query;
    const where: Prisma.TransactionWhereInput = {
      userId,
      type,
      categoryId,
      date: buildDateFilter(query),
    };

    const [transactions, total] = await this.prisma.$transaction([
      this.prisma.transaction.findMany({
        where,
        include: { category: true },
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      items: transactions.map(toTransactionResponse),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(userId: string, id: string): Promise<TransactionResponseDto> {
    return toTransactionResponse(await this.findOwned(userId, id));
  }

  async create(
    userId: string,
    dto: CreateTransactionDto,
  ): Promise<TransactionResponseDto> {
    await this.categoriesService.assertOwned(userId, dto.categoryId);
    const transaction = await this.prisma.transaction.create({
      data: { ...dto, date: toDateOnly(dto.date), userId },
      include: { category: true },
    });
    return toTransactionResponse(transaction);
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateTransactionDto,
  ): Promise<TransactionResponseDto> {
    await this.findOwned(userId, id);
    if (dto.categoryId) {
      await this.categoriesService.assertOwned(userId, dto.categoryId);
    }
    const transaction = await this.prisma.transaction.update({
      where: { id },
      data: { ...dto, date: dto.date ? toDateOnly(dto.date) : undefined },
      include: { category: true },
    });
    return toTransactionResponse(transaction);
  }

  async remove(userId: string, id: string): Promise<void> {
    await this.findOwned(userId, id);
    await this.prisma.transaction.delete({ where: { id } });
  }

  private async findOwned(
    userId: string,
    id: string,
  ): Promise<TransactionWithCategory> {
    const transaction = await this.prisma.transaction.findFirst({
      where: { id, userId },
      include: { category: true },
    });
    if (!transaction) throw new NotFoundException('Transaction not found');
    return transaction;
  }
}
