import { Link, useNavigate, useParams } from 'react-router'
import { ErrorMessage } from '../components/ErrorMessage'
import { TransactionForm } from '../features/transactions/TransactionForm'
import { useCategories } from '../hooks/useCategories'
import {
  useCreateTransaction,
  useTransaction,
  useUpdateTransaction,
} from '../hooks/useTransactions'
import type { Category, Transaction, TransactionInput } from '../types/api'

function toInput(transaction: Transaction): TransactionInput {
  return {
    description: transaction.description,
    amount: transaction.amount,
    categoryId: transaction.category.id,
    date: transaction.date,
    type: transaction.type,
  }
}

function NewTransaction({ categories }: { categories: Category[] }) {
  const navigate = useNavigate()
  const createTransaction = useCreateTransaction()
  return (
    <TransactionForm
      categories={categories}
      isSubmitting={createTransaction.isPending}
      onSubmit={(input) =>
        createTransaction.mutate(input, { onSuccess: () => navigate('/transactions') })
      }
    />
  )
}

function EditTransaction({ id, categories }: { id: string; categories: Category[] }) {
  const navigate = useNavigate()
  const { data: transaction, isPending, error } = useTransaction(id)
  const updateTransaction = useUpdateTransaction()

  if (isPending) return <p className="page-status">Carregando...</p>
  if (error) return <ErrorMessage error={error} title="Transação não encontrada" />

  return (
    <TransactionForm
      defaultValues={toInput(transaction)}
      categories={categories}
      isSubmitting={updateTransaction.isPending}
      onSubmit={(input) =>
        updateTransaction.mutate(
          { id, input },
          { onSuccess: () => navigate('/transactions') },
        )
      }
    />
  )
}

export function TransactionFormPage() {
  const { id } = useParams<{ id: string }>()
  const { data: categories, isPending, error } = useCategories()

  return (
    <>
      <div className="page-header">
        <h1>{id ? 'Editar transação' : 'Nova transação'}</h1>
        <Link to="/transactions" className="button button-ghost">
          Voltar
        </Link>
      </div>
      <section className="card">
        {isPending && <p className="page-status">Carregando...</p>}
        {error && <ErrorMessage error={error} />}
        {categories?.length === 0 && (
          <p>
            Você ainda não tem categorias. <Link to="/categories">Crie uma categoria</Link>{' '}
            antes de registrar transações.
          </p>
        )}
        {categories && categories.length > 0 &&
          (id ? (
            <EditTransaction id={id} categories={categories} />
          ) : (
            <NewTransaction categories={categories} />
          ))}
      </section>
    </>
  )
}
