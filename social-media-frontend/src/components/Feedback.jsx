import './Feedback.css';

export function ErrorMessage({ message, onRetry }) {
  if (!message) return null;
  return <div className="alert alert-danger d-flex flex-wrap align-items-center gap-2" role="alert">
    <span>{message}</span>
    {onRetry && <button type="button" className="btn btn-sm btn-outline-danger ms-auto" onClick={onRetry}>Retry</button>}
  </div>;
}

export function Loading({ children = 'Loading…' }) {
  return <p className="loading" role="status"><span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />{children}</p>;
}

export function Empty({ title, children }) {
  return <div className="surface empty-state"><h2>{title}</h2><p className="muted mb-0">{children}</p></div>;
}
