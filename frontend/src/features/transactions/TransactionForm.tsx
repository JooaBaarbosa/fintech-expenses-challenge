import { useForm } from 'react-hook-form'
import { FormField } from '../../components/FormField'
import type { Category, TransactionInput } from '../../types/api'
import { todayIsoDate } from '../../utils/format'

interface TransactionFormProps {
  defaultValues?: TransactionInput
  categories: Category[]
  isSubmitting: boolean
  onSubmit(values: TransactionInput): void
}

function hasAtMostTwoDecimals(value: number): boolean {
  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-9
}

export function TransactionForm({
  defaultValues,
  categories,
  isSubmitting,
  onSubmit,
}: TransactionFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TransactionInput>({
    defaultValues: defaultValues ?? {
      description: '',
      categoryId: '',
      date: todayIsoDate(),
      type: 'EXPENSE',
    },
  })

  const submit = (values: TransactionInput) =>
    onSubmit({ ...values, description: values.description.trim() })

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <FormField label="Descrição" htmlFor="description" error={errors.description?.message}>
        <input
          id="description"
          {...register('description', {
            validate: (value) => value.trim() !== '' || 'Descrição é obrigatória',
            maxLength: { value: 255, message: 'Máximo de 255 caracteres' },
          })}
        />
      </FormField>
      <div className="form-grid">
        <FormField label="Valor (R$)" htmlFor="amount" error={errors.amount?.message}>
          <input
            id="amount"
            type="number"
            step="0.01"
            min="0.01"
            inputMode="decimal"
            {...register('amount', {
              valueAsNumber: true,
              validate: {
                positive: (value) =>
                  (Number.isFinite(value) && value > 0) || 'Informe um valor maior que zero',
                decimals: (value) =>
                  hasAtMostTwoDecimals(value) || 'Use no máximo 2 casas decimais',
              },
            })}
          />
        </FormField>
        <FormField label="Categoria" htmlFor="categoryId" error={errors.categoryId?.message}>
          <select
            id="categoryId"
            {...register('categoryId', { required: 'Selecione uma categoria' })}
          >
            <option value="">Selecione...</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Data" htmlFor="date" error={errors.date?.message}>
          <input id="date" type="date" {...register('date', { required: 'Informe a data' })} />
        </FormField>
      </div>
      <fieldset className="field radio-group">
        <legend className="sr-only">Tipo</legend>
        <label>
          <input type="radio" value="INCOME" {...register('type')} /> Entrada
        </label>
        <label>
          <input type="radio" value="EXPENSE" {...register('type')} /> Saída
        </label>
      </fieldset>
      <button type="submit" className="button" disabled={isSubmitting}>
        {isSubmitting ? 'Salvando...' : 'Salvar'}
      </button>
    </form>
  )
}
