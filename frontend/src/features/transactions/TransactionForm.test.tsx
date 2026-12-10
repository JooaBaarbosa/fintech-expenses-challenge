import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Category } from '../../types/api'
import { TransactionForm } from './TransactionForm'

const categories: Category[] = [
  { id: 'c1', name: 'Receita de Cliente', description: null, createdAt: '', updatedAt: '' },
]

function setup() {
  const onSubmit = vi.fn()
  render(<TransactionForm categories={categories} isSubmitting={false} onSubmit={onSubmit} />)
  return { onSubmit, user: userEvent.setup() }
}

describe('TransactionForm', () => {
  it('shows validation errors and does not submit when empty', async () => {
    const { onSubmit, user } = setup()
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Descrição é obrigatória')).toBeInTheDocument()
    expect(screen.getByText('Informe um valor maior que zero')).toBeInTheDocument()
    expect(screen.getByText('Selecione uma categoria')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits typed values', async () => {
    const { onSubmit, user } = setup()
    await user.type(screen.getByLabelText('Descrição'), 'Cliente X')
    await user.type(screen.getByLabelText('Valor (R$)'), '1500.5')
    await user.selectOptions(screen.getByLabelText('Categoria'), 'c1')
    await user.clear(screen.getByLabelText('Data'))
    await user.type(screen.getByLabelText('Data'), '2026-03-10')
    await user.click(screen.getByLabelText('Entrada'))
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(onSubmit).toHaveBeenCalledWith({
      description: 'Cliente X',
      amount: 1500.5,
      categoryId: 'c1',
      date: '2026-03-10',
      type: 'INCOME',
    })
  })

  it('rejects amount with more than 2 decimals', async () => {
    const { onSubmit, user } = setup()
    await user.type(screen.getByLabelText('Descrição'), 'Café')
    await user.type(screen.getByLabelText('Valor (R$)'), '10.123')
    await user.selectOptions(screen.getByLabelText('Categoria'), 'c1')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(await screen.findByText('Use no máximo 2 casas decimais')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
