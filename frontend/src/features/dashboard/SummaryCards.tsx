import type { DashboardSummary } from '../../types/api'
import { formatCurrency } from '../../utils/format'

export function SummaryCards({ summary }: { summary: DashboardSummary }) {
  const cards = [
    {
      label: 'Saldo atual',
      value: summary.balance,
      tone: summary.balance < 0 ? 'expense' : '',
    },
    { label: 'Entradas no período', value: summary.totalIncome, tone: 'income' },
    { label: 'Saídas no período', value: summary.totalExpense, tone: 'expense' },
  ]

  return (
    <div className="summary-cards">
      {cards.map((card) => (
        <div key={card.label} className="card summary-card">
          <div className="label">{card.label}</div>
          <div className={`value ${card.tone}`}>{formatCurrency(card.value)}</div>
        </div>
      ))}
    </div>
  )
}
