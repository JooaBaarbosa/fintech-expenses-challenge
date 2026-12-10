import type { PaginationMeta } from '../types/api'

interface PaginationProps {
  meta: PaginationMeta
  onPageChange(page: number): void
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  const totalPages = Math.max(meta.totalPages, 1)

  return (
    <div className="pagination">
      <span className="muted">
        Página {meta.page} de {totalPages} · {meta.total} registro(s)
      </span>
      <button
        type="button"
        className="button button-ghost button-small"
        disabled={meta.page <= 1}
        onClick={() => onPageChange(meta.page - 1)}
      >
        Anterior
      </button>
      <button
        type="button"
        className="button button-ghost button-small"
        disabled={meta.page >= totalPages}
        onClick={() => onPageChange(meta.page + 1)}
      >
        Próxima
      </button>
    </div>
  )
}
