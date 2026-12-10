import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { TransactionFilters, TransactionType } from '../types/api'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 10
const TRANSACTION_TYPES: readonly TransactionType[] = ['INCOME', 'EXPENSE']

function positiveInt(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function isTransactionType(value: string | null): value is TransactionType {
  return TRANSACTION_TYPES.includes(value as TransactionType)
}

export function parseFilters(params: URLSearchParams): TransactionFilters {
  const type = params.get('type')
  const filters: TransactionFilters = {
    page: positiveInt(params.get('page'), DEFAULT_PAGE),
    limit: positiveInt(params.get('limit'), DEFAULT_LIMIT),
  }
  if (isTransactionType(type)) filters.type = type
  for (const key of ['categoryId', 'startDate', 'endDate'] as const) {
    const value = params.get(key)
    if (value) filters[key] = value
  }
  return filters
}

export function toSearchParams(filters: TransactionFilters): URLSearchParams {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === '') continue
    if (key === 'page' && value === DEFAULT_PAGE) continue
    if (key === 'limit' && value === DEFAULT_LIMIT) continue
    params.set(key, String(value))
  }
  return params
}

/** Last valid page when `page` is past the end (e.g. after deleting the last row), else null. */
export function pageOutOfRange(page: number, totalPages: number): number | null {
  return totalPages >= 1 && page > totalPages ? totalPages : null
}

/** Transaction filters backed by the URL, so they survive reloads and are shareable. */
export function useTransactionFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])

  const setFilters = useCallback(
    (patch: Partial<TransactionFilters>) => {
      const resetsPage = Object.keys(patch).some((key) => key !== 'page')
      const next = { ...filters, ...patch }
      if (resetsPage && patch.page === undefined) next.page = DEFAULT_PAGE
      setSearchParams(toSearchParams(next))
    },
    [filters, setSearchParams],
  )

  const clearFilters = useCallback(() => setSearchParams({}), [setSearchParams])

  return { filters, setFilters, clearFilters }
}
