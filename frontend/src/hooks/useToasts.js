import { useCallback, useRef, useState } from 'react';

// Queue of transient notifications. Each toast dismisses itself (see Toasts.jsx).
export function useToasts(limit = 3) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const notify = useCallback(
    (type, message) => {
      nextId.current += 1;
      const toast = { id: nextId.current, type, message };
      setToasts((list) => [...list, toast].slice(-limit));
    },
    [limit],
  );

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  return { toasts, notify, dismiss };
}
