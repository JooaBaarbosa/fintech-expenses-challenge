import type { Category, TransactionFilters as Filters, TransactionType } from '../../types/api'

interface TransactionFiltersProps {
  filters: Filters
  categories: Category[]
  onChange(patch: Partial<Filters>): void
  onClear(): void
}

export function TransactionFilters({
  filters,
  categories,
  onChange,
  onClear,
}: TransactionFiltersProps) {
  return (
    <div className="filters">
      <div className="field">
        <label htmlFor="filter-type">Tipo</label>
        <select
          id="filter-type"
          value={filters.type ?? ''}
          onChange={(event) =>
            onChange({ type: (event.target.value || undefined) as TransactionType | undefined })
          }
        >
          <option value="">Todos</option>
          <option value="INCOME">Entrada</option>
          <option value="EXPENSE">Saída</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="filter-category">Categoria</label>
        <select
          id="filter-category"
          value={filters.categoryId ?? ''}
          onChange={(event) => onChange({ categoryId: event.target.value || undefined })}
        >
          <option value="">Todas</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="filter-start">De</label>
        <input
          id="filter-start"
          type="date"
          value={filters.startDate ?? ''}
          max={filters.endDate}
          onChange={(event) => onChange({ startDate: event.target.value || undefined })}
        />
      </div>
      <div className="field">
        <label htmlFor="filter-end">Até</label>
        <input
          id="filter-end"
          type="date"
          value={filters.endDate ?? ''}
          min={filters.startDate}
          onChange={(event) => onChange({ endDate: event.target.value || undefined })}
        />
      </div>
      <button type="button" className="button button-ghost" onClick={onClear}>
        Limpar filtros
      </button>
    </div>
  )
}
