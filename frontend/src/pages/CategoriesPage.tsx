import { ErrorMessage } from '../components/ErrorMessage'
import { CategoryForm } from '../features/categories/CategoryForm'
import { CategoryList } from '../features/categories/CategoryList'
import { useCategories, useCreateCategory } from '../hooks/useCategories'

export function CategoriesPage() {
  const { data: categories, isPending, error } = useCategories()
  const createCategory = useCreateCategory()

  return (
    <>
      <div className="page-header">
        <h1>Categorias</h1>
      </div>
      <section className="card">
        <h2>Nova categoria</h2>
        <CategoryForm
          idPrefix="new-category"
          submitLabel="Adicionar"
          isSubmitting={createCategory.isPending}
          onSubmit={(input) => createCategory.mutateAsync(input)}
        />
      </section>
      <section className="card">
        <h2>Suas categorias</h2>
        {isPending && <p className="page-status">Carregando...</p>}
        {error && <ErrorMessage error={error} />}
        {categories && <CategoryList categories={categories} />}
      </section>
    </>
  )
}
