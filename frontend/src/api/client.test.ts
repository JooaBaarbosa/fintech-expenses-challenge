import { AxiosError, AxiosHeaders } from 'axios'
import { toApiError } from './client'

function axiosErrorWith(status: number, data: unknown): AxiosError {
  const config = { headers: new AxiosHeaders() }
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, null, {
    status,
    statusText: '',
    headers: {},
    config,
    data,
  })
}

describe('toApiError', () => {
  it('keeps the validation messages array from the API envelope', () => {
    const error = toApiError(axiosErrorWith(400, { message: ['a', 'b'] }))
    expect(error.status).toBe(400)
    expect(error.messages).toEqual(['a', 'b'])
  })

  it('wraps a single string message into an array', () => {
    const error = toApiError(axiosErrorWith(409, { message: 'Email already registered' }))
    expect(error.status).toBe(409)
    expect(error.messages).toEqual(['Email already registered'])
  })

  it('reports network failures with status 0', () => {
    const error = toApiError(new AxiosError('Network Error', 'ERR_NETWORK'))
    expect(error.status).toBe(0)
    expect(error.messages).toEqual(['Could not reach the server'])
  })
})
