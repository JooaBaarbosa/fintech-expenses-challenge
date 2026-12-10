import { BadRequestException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { DateRangeQueryDto } from '../dto/date-range-query.dto';

export function toDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Inclusive date filter; returns undefined when no bound is given. */
export function buildDateFilter(
  range: DateRangeQueryDto,
): Prisma.DateTimeFilter | undefined {
  const { startDate, endDate } = range;
  if (startDate && endDate && startDate > endDate) {
    throw new BadRequestException(
      'startDate must be before or equal to endDate',
    );
  }
  if (!startDate && !endDate) return undefined;
  return {
    ...(startDate && { gte: toDateOnly(startDate) }),
    ...(endDate && { lte: toDateOnly(endDate) }),
  };
}
