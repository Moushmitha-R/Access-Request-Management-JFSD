import { titleCase } from '../utils/format.js';

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className='spinner-wrap' role='status'>
      <span className='spinner' aria-hidden='true' />
      <span>{label}</span>
    </div>
  );
}

export function Alert({ type = 'error', children, onClose }) {
  if (!children) return null;
  return (
    <div className={`alert alert-${type}`} role='alert'>
      <span>{children}</span>
      {onClose && (
        <button className='alert-x' onClick={onClose} aria-label='Dismiss'>×</button>
      )}
    </div>
  );
}

export function StatusBadge({ status }) {
  const s = String(status || '').toUpperCase();
  return <span className={`badge badge-${s.toLowerCase()}`}>{titleCase(s) || 'Unknown'}</span>;
}

export function Field({ label, error, children }) {
  return (
    <label className='field'>
      <span className='field-label'>{label}</span>
      {children}
      {error && <span className='field-error'>{error}</span>}
    </label>
  );
}