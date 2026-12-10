import { toApiError } from '../api/client'

interface ErrorMessageProps {
  error: unknown
  title?: string
}

export function ErrorMessage({ error, title = 'Algo deu errado' }: ErrorMessageProps) {
  const { messages } = toApiError(error)
  return (
    <div className="error-box" role="alert">
      <strong>{title}</strong>
      {messages.map((message) => (
        <p key={message}>{message}</p>
      ))}
    </div>
  )
}
