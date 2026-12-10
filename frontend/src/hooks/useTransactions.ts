import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import * as transactionsApi from '../api/transactions'
import type { TransactionFilters, TransactionInput } from '../types/api'
import { mutationFeedback } from './mutationFeedback'

export const transactionKeys = {
  all: ['transactions'] as const,
  list: (filters: TransactionFilters) => [...transactionKeys.all, 'list', filters] as const,
  detail: (id: string) => [...transactionKeys.all, 'detail', id] as const,
}

export function useTransactions(filters: TransactionFilters) {
  return useQuery({
    queryKey: transactionKeys.list(filters),
    queryFn: () => transactionsApi.listTransactions(filters),
    placeholderData: keepPreviousData,
  })
}

export function useTransaction(id: string) {
  return useQuery({
    queryKey: transactionKeys.detail(id),
    queryFn: () => transactionsApi.getTransaction(id),
  })
}

function useTransactionMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<unknown>,
  successMessage: string,
) {
  const queryClient = useQueryClient()
  const feedback = mutationFeedback(successMessage)
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: transactionKeys.all })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      feedback.onSuccess()
    },
    onError: feedback.onError,
  })
}

export function useCreateTransaction() {
  return useTransactionMutation(
    (input: TransactionInput) => transactionsApi.createTransaction(input),
    'Transação criada',
  )
}

export function useUpdateTransaction() {
  return useTransactionMutation(
    ({ id, input }: { id: string; input: Partial<TransactionInput> }) =>
      transactionsApi.updateTransaction(id, input),
    'Transação atualizada',
  )
}

export function useDeleteTransaction() {
  return useTransactionMutation(
    (id: string) => transactionsApi.deleteTransaction(id),
    'Transação excluída',
  )
}
