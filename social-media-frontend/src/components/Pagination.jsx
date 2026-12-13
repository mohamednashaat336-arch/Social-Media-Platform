import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Pagination.css';

export default function Pagination({ page, limit, total, onChange, label = 'Results' }) {
  const lastPage = Math.max(1, Math.ceil(total / limit));
  if (lastPage === 1 && page === 1) return null;
  return <nav className="pager" aria-label={`${label} pagination`}>
    <button type="button" className="btn btn-quiet" disabled={page <= 1} onClick={() => onChange(page - 1)}>
      <ChevronLeft size={16} /> Previous
    </button>
    <span className="muted small">Page {page} of {lastPage}</span>
    <button type="button" className="btn btn-quiet" disabled={page >= lastPage} onClick={() => onChange(page + 1)}>
      Next <ChevronRight size={16} />
    </button>
  </nav>;
}
