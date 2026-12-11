import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CategoryForm } from './CategoryForm'

function setup(onSubmit: () => Promise<unknown>) {
  render(
    <CategoryForm
      idPrefix="test"
      submitLabel="Adicionar"
      isSubmitting={false}
      onSubmit={onSubmit}
    />,
  )
  return userEvent.setup()
}

describe('CategoryForm', () => {
  it('clears the form after a successful create', async () => {
    const user = setup(vi.fn().mockResolvedValue(undefined))
    await user.type(screen.getByLabelText('Nome'), 'Viagens')
    await user.click(screen.getByRole('button', { name: 'Adicionar' }))
    expect(screen.getByLabelText('Nome')).toHaveValue('')
  })

  it('keeps the typed values when saving fails, without an unhandled rejection', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Category name already exists'))
    const user = setup(onSubmit)
    await user.type(screen.getByLabelText('Nome'), 'Viagens')
    await user.click(screen.getByRole('button', { name: 'Adicionar' }))
    expect(onSubmit).toHaveBeenCalled()
    expect(screen.getByLabelText('Nome')).toHaveValue('Viagens')
  })
})
