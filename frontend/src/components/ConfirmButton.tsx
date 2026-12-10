import { useState } from 'react'

interface ConfirmButtonProps {
  label: string
  confirmLabel?: string
  disabled?: boolean
  onConfirm(): void
}

/** Two-step destructive action: first click arms, second click confirms. */
export function ConfirmButton({
  label,
  confirmLabel = 'Confirmar',
  disabled,
  onConfirm,
}: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false)

  if (!armed) {
    return (
      <button
        type="button"
        className="button button-ghost button-small"
        disabled={disabled}
        onClick={() => setArmed(true)}
      >
        {label}
      </button>
    )
  }

  return (
    <span className="actions">
      <button
        type="button"
        className="button button-danger button-small"
        disabled={disabled}
        onClick={() => {
          setArmed(false)
          onConfirm()
        }}
      >
        {confirmLabel}
      </button>
      <button
        type="button"
        className="button button-ghost button-small"
        onClick={() => setArmed(false)}
      >
        Cancelar
      </button>
    </span>
  )
}
