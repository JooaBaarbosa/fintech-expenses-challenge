import { pageOutOfRange, parseFilters, toSearchParams } from './useTransactionFilters'

describe('parseFilters', () => {
  it('reads valid params and applies defaults', () => {
    expect(parseFilters(new URLSearchParams('page=2&type=INCOME&categoryId=abc'))).toEqual({
      page: 2,
      limit: 10,
      type: 'INCOME',
      categoryId: 'abc',
    })
  })

  it('ignores invalid page and type values', () => {
    expect(parseFilters(new URLSearchParams('page=x&type=FOO'))).toEqual({
      page: 1,
      limit: 10,
    })
  })

  it('keeps date range params', () => {
    expect(
      parseFilters(new URLSearchParams('startDate=2026-02-01&endDate=2026-02-28')),
    ).toMatchObject({ startDate: '2026-02-01', endDate: '2026-02-28' })
  })
})

describe('toSearchParams', () => {
  it('omits defaults and empty values', () => {
    const params = toSearchParams({ page: 1, limit: 10, type: 'EXPENSE', categoryId: '' })
    expect(params.toString()).toBe('type=EXPENSE')
  })
})

describe('pageOutOfRange', () => {
  it('returns the last page when the current page is past the end', () => {
    expect(pageOutOfRange(2, 1)).toBe(1)
  })

  it('returns null when the page is within range or there are no results', () => {
    expect(pageOutOfRange(1, 1)).toBeNull()
    expect(pageOutOfRange(1, 0)).toBeNull()
  })
})
