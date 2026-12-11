import { Injectable } from '@nestjs/common';
import { Prisma, TransactionType } from '@prisma/client';
import { DateRangeQueryDto } from '../common/dto/date-range-query.dto';
import { buildDateFilter } from '../common/utils/date.util';
import { PrismaService } from '../prisma/prisma.service';
import {
  DashboardSummaryDto,
  TopExpenseCategoryDto,
} from './dto/dashboard-summary.dto';

const TOP_CATEGORIES_LIMIT = 3;

type TotalsByType = Record<TransactionType, Prisma.Decimal>;

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(
    userId: string,
    range: DateRangeQueryDto,
  ): Promise<DashboardSummaryDto> {
    const date = buildDateFilter(range);
    const [allTime, period, topExpenseCategories] = await Promise.all([
      this.sumByType({ userId }),
      this.sumByType({ userId, date }),
      this.topExpenseCategories({ userId, date }),
    ]);

    return {
      balance: allTime.INCOME.minus(allTime.EXPENSE).toNumber(),
      totalIncome: period.INCOME.toNumber(),
      totalExpense: period.EXPENSE.toNumber(),
      period: {
        startDate: range.startDate ?? null,
        endDate: range.endDate ?? null,
      },
      topExpenseCategories,
    };
  }

  private async sumByType(
    where: Prisma.TransactionWhereInput,
  ): Promise<TotalsByType> {
    const groups = await this.prisma.transaction.groupBy({
      by: ['type'],
      where,
      _sum: { amount: true },
    });
    const totals: TotalsByType = {
      INCOME: new Prisma.Decimal(0),
      EXPENSE: new Prisma.Decimal(0),
    };
    for (const group of groups) {
      totals[group.type] = group._sum.amount ?? new Prisma.Decimal(0);
    }
    return totals;
  }

  private async topExpenseCategories(
    where: Prisma.TransactionWhereInput,
  ): Promise<TopExpenseCategoryDto[]> {
    const groups = await this.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: { ...where, type: TransactionType.EXPENSE },
      _sum: { amount: true },
      // categoryId breaks ties so equal totals always come back in the same order.
      orderBy: [{ _sum: { amount: 'desc' } }, { categoryId: 'asc' }],
      take: TOP_CATEGORIES_LIMIT,
    });
    const categories = await this.prisma.category.findMany({
      where: { id: { in: groups.map((group) => group.categoryId) } },
      select: { id: true, name: true },
    });
    const names = new Map(
      categories.map((category) => [category.id, category.name]),
    );

    return groups.map((group) => ({
      categoryId: group.categoryId,
      name: names.get(group.categoryId) ?? '',
      total: (group._sum.amount ?? new Prisma.Decimal(0)).toNumber(),
    }));
  }
}
