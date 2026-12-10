import { useState } from 'react'
import { ErrorMessage } from '../components/ErrorMessage'
import { PeriodPicker } from '../features/dashboard/PeriodPicker'
import { SummaryCards } from '../features/dashboard/SummaryCards'
import { TopCategories } from '../features/dashboard/TopCategories'
import { useDashboard } from '../hooks/useDashboard'
import type { DateRange } from '../types/api'
import { currentMonthRange } from '../utils/format'

export function DashboardPage() {
  const [range, setRange] = useState<DateRange>(() => currentMonthRange())
  const { data: summary, isPending, error } = useDashboard(range)

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>
      <section className="card">
        <PeriodPicker range={range} onChange={setRange} />
      </section>
      {isPending && <p className="page-status">Carregando...</p>}
      {error && <ErrorMessage error={error} title="Não foi possível carregar o dashboard" />}
      {summary && (
        <>
          <SummaryCards summary={summary} />
          <section className="card">
            <h2>Categorias com maior volume de saídas</h2>
            <TopCategories categories={summary.topExpenseCategories} />
          </section>
        </>
      )}
    </>
  )
}
