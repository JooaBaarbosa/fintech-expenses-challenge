import { useState } from 'react'
import { ConfirmButton } from '../../components/ConfirmButton'
import { useDeleteCategory, useUpdateCategory } from '../../hooks/useCategories'
import type { Category } from '../../types/api'
import { CategoryForm } from './CategoryForm'

export function CategoryList({ categories }: { categories: Category[] }) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const updateCategory = useUpdateCategory()
  const deleteCategory = useDeleteCategory()

  if (categories.length === 0) {
    return <p className="muted">Nenhuma categoria cadastrada ainda.</p>
  }

  return (
    <ul className="list">
      {categories.map((category) =>
        editingId === category.id ? (
          <li key={category.id} className="list-item">
            <CategoryForm
              idPrefix={`edit-${category.id}`}
              defaultValues={{
                name: category.name,
                description: category.description ?? '',
              }}
              submitLabel="Salvar"
              isSubmitting={updateCategory.isPending}
              onCancel={() => setEditingId(null)}
              onSubmit={(input) =>
                updateCategory.mutateAsync(
                  // An empty string clears the description; undefined would keep the old one.
                  { id: category.id, input: { ...input, description: input.description ?? '' } },
                  { onSuccess: () => setEditingId(null) },
                )
              }
            />
          </li>
        ) : (
          <li key={category.id} className="list-item">
            <div>
              <strong>{category.name}</strong>
              {category.description && <p className="muted">{category.description}</p>}
            </div>
            <div className="actions">
              <button
                type="button"
                className="button button-ghost button-small"
                onClick={() => setEditingId(category.id)}
              >
                Editar
              </button>
              <ConfirmButton
                label="Excluir"
                disabled={deleteCategory.isPending}
                onConfirm={() => deleteCategory.mutate(category.id)}
              />
            </div>
          </li>
        ),
      )}
    </ul>
  )
}
