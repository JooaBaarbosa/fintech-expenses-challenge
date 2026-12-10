import { useEffect } from 'react'
import { Link } from 'react-router'
import { ErrorMessage } from '../components/ErrorMessage'
import { Pagination } from '../components/Pagination'
import { TransactionFilters } from '../features/transactions/TransactionFilters'
import { TransactionTable } from '../features/transactions/TransactionTable'
import { useCategories } from '../hooks/useCategories'
import { pageOutOfRange, useTransactionFilters } from '../hooks/useTransactionFilters'
import { useTransactions } from '../hooks/useTransactions'

export function TransactionsPage() {
  const { filters, setFilters, clearFilters } = useTransactionFilters()
  const { data, isPending, error } = useTransactions(filters)
  const { data: categories = [] } = useCategories()

  const lastValidPage = data ? pageOutOfRange(filters.page, data.meta.totalPages) : null
  useEffect(() => {
    if (lastValidPage !== null) setFilters({ page: lastValidPage })
  }, [lastValidPage, setFilters])

  return (
    <>
      <div className="page-header">
        <h1>Transações</h1>
        <Link to="/transactions/new" className="button">
          Nova transação
        </Link>
      </div>
      <section className="card">
        <TransactionFilters
          filters={filters}
          categories={categories}
          onChange={setFilters}
          onClear={clearFilters}
        />
      </section>
      <section className="card">
        {isPending && <p className="page-status">Carregando...</p>}
        {error && <ErrorMessage error={error} title="Não foi possível carregar as transações" />}
        {data && (
          <>
            <TransactionTable transactions={data.data} />
            <Pagination meta={data.meta} onPageChange={(page) => setFilters({ page })} />
          </>
        )}
      </section>
    </>
  )
}
