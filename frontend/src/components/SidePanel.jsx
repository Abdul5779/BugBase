import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CloseIcon } from './icons';
import './SidePanel.css';

// Slide-in panel on the right (full-height sheet on small screens).
// User-initiated closes (Esc, scrim, close button) play the exit animation, then call onClose.
// `busy` blocks closing while a save or delete is in flight.
export default function SidePanel({ title, onClose, busy = false, initialFocus, children }) {
  const panelRef = useRef(null);
  const [closing, setClosing] = useState(false);
  useFocusTrap(panelRef, { initialFocus });

  const requestClose = useCallback(() => {
    if (!busy) setClosing(true);
  }, [busy]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        requestClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const onAnimationEnd = (e) => {
    if (closing && e.target === panelRef.current) onClose();
  };

  return (
    <div className="panel-layer" data-closing={closing || undefined}>
      <div className="panel-scrim" onClick={requestClose} aria-hidden="true" />
      <section
        ref={panelRef}
        className="panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
        tabIndex={-1}
        onAnimationEnd={onAnimationEnd}
      >
        <header className="panel__header">
          <h2 id="panel-title" className="panel__heading">
            {title}
          </h2>
          <button
            type="button"
            className="btn btn--icon"
            onClick={requestClose}
            disabled={busy}
            aria-label="Close panel"
          >
            <CloseIcon />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}
