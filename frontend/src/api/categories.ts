import type { ApiResponse, Category, CategoryInput } from '../types/api'
import { api } from './client'

export async function listCategories(): Promise<Category[]> {
  const { data } = await api.get<ApiResponse<Category[]>>('/categories')
  return data.data
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const { data } = await api.post<ApiResponse<Category>>('/categories', input)
  return data.data
}

export async function updateCategory(
  id: string,
  input: Partial<CategoryInput>,
): Promise<Category> {
  const { data } = await api.patch<ApiResponse<Category>>(`/categories/${id}`, input)
  return data.data
}

export async function deleteCategory(id: string): Promise<void> {
  await api.delete(`/categories/${id}`)
}
