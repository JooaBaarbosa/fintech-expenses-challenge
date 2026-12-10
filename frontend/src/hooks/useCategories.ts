import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as categoriesApi from '../api/categories'
import type { CategoryInput } from '../types/api'
import { mutationFeedback } from './mutationFeedback'

export const categoryKeys = { all: ['categories'] as const }

export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: categoriesApi.listCategories,
  })
}

function useInvalidateCategories(alsoDependents: boolean) {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    if (alsoDependents) {
      void queryClient.invalidateQueries({ queryKey: ['transactions'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    }
  }
}

export function useCreateCategory() {
  const invalidate = useInvalidateCategories(false)
  const feedback = mutationFeedback('Categoria criada')
  return useMutation({
    mutationFn: (input: CategoryInput) => categoriesApi.createCategory(input),
    onSuccess: () => {
      invalidate()
      feedback.onSuccess()
    },
    onError: feedback.onError,
  })
}

export function useUpdateCategory() {
  const invalidate = useInvalidateCategories(true)
  const feedback = mutationFeedback('Categoria atualizada')
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CategoryInput> }) =>
      categoriesApi.updateCategory(id, input),
    onSuccess: () => {
      invalidate()
      feedback.onSuccess()
    },
    onError: feedback.onError,
  })
}

export function useDeleteCategory() {
  const invalidate = useInvalidateCategories(true)
  const feedback = mutationFeedback('Categoria excluída')
  return useMutation({
    mutationFn: (id: string) => categoriesApi.deleteCategory(id),
    onSuccess: () => {
      invalidate()
      feedback.onSuccess()
    },
    onError: feedback.onError,
  })
}
