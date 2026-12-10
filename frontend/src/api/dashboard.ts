import type { ApiResponse, DashboardSummary, DateRange } from '../types/api'
import { api } from './client'

export async function getDashboard(range: DateRange): Promise<DashboardSummary> {
  const { data } = await api.get<ApiResponse<DashboardSummary>>('/dashboard', {
    params: range,
  })
  return data.data
}
