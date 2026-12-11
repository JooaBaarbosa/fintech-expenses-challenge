import { useForm } from 'react-hook-form'
import { FormField } from '../../components/FormField'
import type { CategoryInput } from '../../types/api'

interface CategoryFormProps {
  idPrefix: string
  defaultValues?: CategoryInput
  submitLabel: string
  isSubmitting: boolean
  onSubmit(values: CategoryInput): Promise<unknown>
  onCancel?(): void
}

export function CategoryForm({
  idPrefix,
  defaultValues,
  submitLabel,
  isSubmitting,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryInput>({ defaultValues })

  const submit = async (values: CategoryInput) => {
    try {
      await onSubmit({
        name: values.name.trim(),
        description: values.description?.trim() || undefined,
      })
      if (!defaultValues) reset()
    } catch {
      // The mutation's onError already shows the toast; keep the typed values for a retry.
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <div className="form-grid">
        <FormField label="Nome" htmlFor={`${idPrefix}-name`} error={errors.name?.message}>
          <input
            id={`${idPrefix}-name`}
            {...register('name', {
              required: 'Informe o nome',
              validate: (value) => value.trim() !== '' || 'Informe o nome',
              maxLength: { value: 60, message: 'Máximo de 60 caracteres' },
            })}
          />
        </FormField>
        <FormField
          label="Descrição (opcional)"
          htmlFor={`${idPrefix}-description`}
          error={errors.description?.message}
        >
          <input
            id={`${idPrefix}-description`}
            {...register('description', {
              maxLength: { value: 255, message: 'Máximo de 255 caracteres' },
            })}
          />
        </FormField>
      </div>
      <div className="actions">
        <button type="submit" className="button" disabled={isSubmitting}>
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="button button-ghost" onClick={onCancel}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
