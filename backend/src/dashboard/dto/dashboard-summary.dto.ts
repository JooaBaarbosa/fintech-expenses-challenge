export class TopExpenseCategoryDto {
  categoryId!: string;
  name!: string;
  total!: number;
}

export class DashboardSummaryDto {
  /** All-time balance (income − expense), independent of the period. */
  balance!: number;
  totalIncome!: number;
  totalExpense!: number;
  period!: { startDate: string | null; endDate: string | null };
  topExpenseCategories!: TopExpenseCategoryDto[];
}
