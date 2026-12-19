import { memo, useEffect } from 'react';
import { CloseIcon } from './icons';
import './Toasts.css';

const Toast = memo(function Toast({ toast, onDismiss }) {
  useEffect(() => {
    const t = setTimeout(() => onDismiss(toast.id), toast.type === 'error' ? 7000 : 3500);
    return () => clearTimeout(t);
  }, [toast.id, toast.type, onDismiss]);

  return (
    <li className={`toast toast--${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}>
      <span className="toast__message">{toast.message}</span>
      <button type="button" className="toast__close" onClick={() => onDismiss(toast.id)} aria-label="Dismiss">
        <CloseIcon size={14} />
      </button>
    </li>
  );
});

// Success and error notifications; they dismiss themselves (errors stay longer).
export default function Toasts({ toasts, onDismiss }) {
  return (
    <ol className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </ol>
  );
}
