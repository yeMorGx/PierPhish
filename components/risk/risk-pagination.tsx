type RiskPaginationProps = {
  page: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
};

export function RiskPagination({
  page,
  total,
  pageSize,
  onPageChange,
}: RiskPaginationProps) {
  if (total <= pageSize) return null;

  const lastPage = Math.ceil(total / pageSize) - 1;
  const first = page * pageSize + 1;
  const last = Math.min(first + pageSize - 1, total);
  const buttonClass =
    "min-h-10 rounded-lg border border-[var(--border)] px-3 text-sm text-[var(--text)] transition-colors hover:bg-[var(--surface)] focus-visible:bg-[var(--surface)] focus-visible:underline focus-visible:outline-none disabled:text-[var(--text-muted)]";

  return (
    <nav
      className="mt-4 flex flex-wrap items-center gap-3"
      aria-label="Páginas de pessoas por risco"
    >
      <span className="text-sm text-[var(--text-muted)]" aria-live="polite">
        {first}–{last} de {total} pessoas
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          className={buttonClass}
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
        >
          Anterior
        </button>
        <button
          type="button"
          className={buttonClass}
          disabled={page === lastPage}
          onClick={() => onPageChange(page + 1)}
        >
          Próxima
        </button>
      </div>
    </nav>
  );
}
