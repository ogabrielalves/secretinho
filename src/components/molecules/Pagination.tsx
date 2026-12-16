import { Icon } from "../atoms/Icon";
import styles from "./Pagination.module.css";

interface Props {
  page: number;
  pageCount: number;
  summary: string;
  onPage: (page: number) => void;
}

export function Pagination({ page, pageCount, summary, onPage }: Props) {
  return (
    <nav aria-label="Paginação" className={styles.pagination}>
      <span className={styles.summary}>{summary}</span>
      {pageCount > 1 && (
        <span className={styles.pages}>
          <button type="button" className={styles.pager} aria-label="Página anterior" disabled={page === 1} onClick={() => onPage(page - 1)}>
            <Icon name="previous" size={16} />
          </button>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
            <button key={number} type="button" className={styles.pager} aria-current={number === page ? "page" : undefined} onClick={() => onPage(number)}>
              {number}
            </button>
          ))}
          <button type="button" className={styles.pager} aria-label="Próxima página" disabled={page === pageCount} onClick={() => onPage(page + 1)}>
            <Icon name="next" size={16} />
          </button>
        </span>
      )}
    </nav>
  );
}
