import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getDashboard } from '../api/dashboard'
import type { DateRange } from '../types/api'

export function useDashboard(range: DateRange) {
  return useQuery({
    queryKey: ['dashboard', range],
    queryFn: () => getDashboard(range),
    placeholderData: keepPreviousData,
  })
}
