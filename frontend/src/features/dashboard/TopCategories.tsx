import type { TopExpenseCategory } from '../../types/api'
import { formatCurrency } from '../../utils/format'

export function TopCategories({ categories }: { categories: TopExpenseCategory[] }) {
  if (categories.length === 0) {
    return <p className="muted">Nenhuma saída registrada no período.</p>
  }

  const highest = categories[0].total

  return (
    <ol className="list">
      {categories.map((category) => (
        <li key={category.categoryId} className="list-item">
          <div style={{ flex: 1 }}>
            <strong>{category.name}</strong>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: `${(category.total / highest) * 100}%` }}
              />
            </div>
          </div>
          <span className="amount expense">{formatCurrency(category.total)}</span>
        </li>
      ))}
    </ol>
  )
}
