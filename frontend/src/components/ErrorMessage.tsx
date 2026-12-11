import { toApiError } from '../api/client'
import { userMessages } from '../api/errorMessages'

interface ErrorMessageProps {
  error: unknown
  title?: string
}

export function ErrorMessage({ error, title = 'Algo deu errado' }: ErrorMessageProps) {
  const messages = userMessages(toApiError(error))
  return (
    <div className="error-box" role="alert">
      <strong>{title}</strong>
      {messages.map((message) => (
        <p key={message}>{message}</p>
      ))}
    </div>
  )
}
