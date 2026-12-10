export type TransactionType = 'INCOME' | 'EXPENSE'

export interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface Category {
  id: string
  name: string
  description: string | null
  createdAt: string
  updatedAt: string
}

export interface Transaction {
  id: string
  description: string
  amount: number
  type: TransactionType
  /** Calendar date in the YYYY-MM-DD format. */
  date: string
  category: Pick<Category, 'id' | 'name'>
  createdAt: string
  updatedAt: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ApiResponse<T> {
  data: T
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

export interface ApiErrorBody {
  statusCode: number
  error: string
  message: string | string[]
  path: string
  timestamp: string
}

export interface DateRange {
  startDate?: string
  endDate?: string
}

export interface TopExpenseCategory {
  categoryId: string
  name: string
  total: number
}

export interface DashboardSummary {
  balance: number
  totalIncome: number
  totalExpense: number
  period: { startDate: string | null; endDate: string | null }
  topExpenseCategories: TopExpenseCategory[]
}

export interface AuthResponse {
  accessToken: string
  user: User
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput extends LoginInput {
  name: string
}

export interface TransactionFilters extends DateRange {
  page: number
  limit: number
  type?: TransactionType
  categoryId?: string
}

export type TransactionInput = Pick<
  Transaction,
  'description' | 'amount' | 'type' | 'date'
> & { categoryId: string }

export interface CategoryInput {
  name: string
  description?: string
}
