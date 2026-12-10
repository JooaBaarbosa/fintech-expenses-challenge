import { currentMonthRange, formatCurrency, formatDate } from './format'

describe('formatCurrency', () => {
  it('formats BRL with pt-BR separators', () => {
    expect(formatCurrency(1234.5)).toContain('1.234,50')
  })
})

describe('formatDate', () => {
  it('converts YYYY-MM-DD to DD/MM/YYYY without timezone shift', () => {
    expect(formatDate('2026-03-10')).toBe('10/03/2026')
  })
})

describe('currentMonthRange', () => {
  it('returns the first and last day of the given month', () => {
    expect(currentMonthRange(new Date(2026, 1, 15))).toEqual({
      startDate: '2026-02-01',
      endDate: '2026-02-28',
    })
  })
})
