import './Pagination.css';

export interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (nextPage: number) => void;
  className?: string;
}

export function Pagination({ page, totalPages, onChange, className = '' }: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const currentPage = Math.min(Math.max(1, page), safeTotalPages);
  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= safeTotalPages;

  return (
    <nav aria-label="Paginacja" className={`ui-pagination ${className}`.trim()}>
      <button
        type="button"
        disabled={isFirstPage}
        onClick={() => onChange(currentPage - 1)}
        className="ui-pagination__btn"
      >
        Poprzednia
      </button>

      <span className="ui-pagination__status">
        Strona {currentPage} z {safeTotalPages}
      </span>

      <button
        type="button"
        disabled={isLastPage}
        onClick={() => onChange(currentPage + 1)}
        className="ui-pagination__btn"
      >
        Następna
      </button>
    </nav>
  );
}
