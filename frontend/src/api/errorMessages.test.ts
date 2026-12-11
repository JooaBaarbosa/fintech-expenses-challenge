import { ApiError } from './client'
import { errorMessage, userMessages } from './errorMessages'

describe('userMessages', () => {
  it('translates known API messages to Portuguese', () => {
    const error = new ApiError(409, ['Category has transactions and cannot be deleted'])
    expect(userMessages(error)).toEqual([
      'Esta categoria possui transações e não pode ser excluída',
    ])
  })

  it('translates the foreign key conflict message', () => {
    expect(userMessages(new ApiError(409, ['Resource is in use']))).toEqual([
      'Este registro está em uso e não pode ser alterado',
    ])
  })

  it('translates network failures', () => {
    expect(userMessages(new ApiError(0, ['Could not reach the server']))).toEqual([
      'Não foi possível conectar ao servidor',
    ])
  })

  it('falls back to a Portuguese message by status for unknown messages', () => {
    const error = new ApiError(400, ['amount must not be greater than 999999999999.99'])
    expect(userMessages(error)).toEqual(['Dados inválidos. Verifique os campos e tente novamente.'])
  })

  it('does not repeat the same fallback for several unknown messages', () => {
    const error = new ApiError(400, ['a must be a string', 'b must be a number'])
    expect(userMessages(error)).toHaveLength(1)
  })

  it('accepts any thrown value', () => {
    expect(errorMessage(new Error('boom'))).toBe('Erro inesperado. Tente novamente.')
  })
})
