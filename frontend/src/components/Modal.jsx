import { useEffect, useRef } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import './Modal.css';

// Small centred dialog for confirmations. Sits above the side panel.
export default function Modal({ title, onClose, children, initialFocus }) {
  const ref = useRef(null);
  useFocusTrap(ref, { initialFocus });

  // Capture phase so Esc closes only this dialog, not the panel underneath
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <div className="modal-layer">
      <div className="modal-scrim" onClick={onClose} aria-hidden="true" />
      <div ref={ref} className="modal" role="alertdialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1}>
        <h2 id="modal-title" className="modal__title">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
