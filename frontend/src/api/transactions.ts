import type {
  ApiResponse,
  PaginatedResponse,
  Transaction,
  TransactionFilters,
  TransactionInput,
} from '../types/api'
import { api } from './client'

export async function listTransactions(
  filters: TransactionFilters,
): Promise<PaginatedResponse<Transaction>> {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== undefined && value !== ''),
  )
  const { data } = await api.get<PaginatedResponse<Transaction>>('/transactions', {
    params,
  })
  return data
}

export async function getTransaction(id: string): Promise<Transaction> {
  const { data } = await api.get<ApiResponse<Transaction>>(`/transactions/${id}`)
  return data.data
}

export async function createTransaction(input: TransactionInput): Promise<Transaction> {
  const { data } = await api.post<ApiResponse<Transaction>>('/transactions', input)
  return data.data
}

export async function updateTransaction(
  id: string,
  input: Partial<TransactionInput>,
): Promise<Transaction> {
  const { data } = await api.patch<ApiResponse<Transaction>>(`/transactions/${id}`, input)
  return data.data
}

export async function deleteTransaction(id: string): Promise<void> {
  await api.delete(`/transactions/${id}`)
}
