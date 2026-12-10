import { Link } from 'react-router'
import { ConfirmButton } from '../../components/ConfirmButton'
import { useDeleteTransaction } from '../../hooks/useTransactions'
import type { Transaction } from '../../types/api'
import { formatCurrency, formatDate } from '../../utils/format'

const TYPE_LABEL = { INCOME: 'Entrada', EXPENSE: 'Saída' } as const

export function TransactionTable({ transactions }: { transactions: Transaction[] }) {
  const deleteTransaction = useDeleteTransaction()

  if (transactions.length === 0) {
    return <p className="page-status">Nenhuma transação encontrada.</p>
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Descrição</th>
            <th>Categoria</th>
            <th>Tipo</th>
            <th className="amount">Valor</th>
            <th aria-label="Ações" />
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => {
            const tone = transaction.type === 'INCOME' ? 'income' : 'expense'
            return (
              <tr key={transaction.id}>
                <td>{formatDate(transaction.date)}</td>
                <td>{transaction.description}</td>
                <td>
                  <span className="badge">{transaction.category.name}</span>
                </td>
                <td className={tone}>{TYPE_LABEL[transaction.type]}</td>
                <td className={`amount ${tone}`}>
                  {transaction.type === 'EXPENSE' ? '− ' : ''}
                  {formatCurrency(transaction.amount)}
                </td>
                <td>
                  <div className="actions">
                    <Link
                      className="button button-ghost button-small"
                      to={`/transactions/${transaction.id}/edit`}
                    >
                      Editar
                    </Link>
                    <ConfirmButton
                      label="Excluir"
                      disabled={deleteTransaction.isPending}
                      onConfirm={() => deleteTransaction.mutate(transaction.id)}
                    />
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
