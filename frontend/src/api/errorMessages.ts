import { type ApiError, toApiError } from './client'

/** API messages (kept in English on the server) mapped to the UI language. */
const GENERIC_MESSAGE = 'Erro inesperado. Tente novamente.'

const TRANSLATIONS: Record<string, string> = {
  'Unexpected error': GENERIC_MESSAGE,
  'Email already registered': 'Este e-mail já está cadastrado',
  'Invalid credentials': 'E-mail ou senha inválidos',
  'Invalid or missing token': 'Sua sessão expirou. Entre novamente.',
  'User not found': 'Usuário não encontrado',
  'Category not found': 'Categoria não encontrada',
  'Category name already exists': 'Já existe uma categoria com esse nome',
  'Category has transactions and cannot be deleted':
    'Esta categoria possui transações e não pode ser excluída',
  'Transaction not found': 'Transação não encontrada',
  'startDate must be before or equal to endDate':
    'A data inicial deve ser anterior ou igual à data final',
  'Resource already exists': 'Este registro já existe',
  'Resource not found': 'Registro não encontrado',
  'Resource is in use': 'Este registro está em uso e não pode ser alterado',
  'Internal server error': 'Erro interno do servidor. Tente novamente.',
  'Could not reach the server': 'Não foi possível conectar ao servidor',
}

const FALLBACK_BY_STATUS: Record<number, string> = {
  0: 'Não foi possível conectar ao servidor',
  400: 'Dados inválidos. Verifique os campos e tente novamente.',
  401: 'Sua sessão expirou. Entre novamente.',
  403: 'Você não tem permissão para esta ação',
  404: 'Registro não encontrado',
  409: 'Esta operação entra em conflito com dados existentes',
}

/** Portuguese messages for an API error; unknown messages fall back to a text per HTTP status. */
export function userMessages(error: ApiError): string[] {
  const fallback = FALLBACK_BY_STATUS[error.status] ?? GENERIC_MESSAGE
  const translated = error.messages.map((message) => TRANSLATIONS[message] ?? fallback)
  return [...new Set(translated)]
}

/** Single-line Portuguese message for any thrown value, ready for a toast. */
export function errorMessage(error: unknown): string {
  return userMessages(toApiError(error)).join('\n')
}
