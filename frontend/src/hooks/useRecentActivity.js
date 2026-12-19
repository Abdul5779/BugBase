import { useEffect, useState } from 'react';
import { bugService } from '../services/bugService';

// Recent history across all bugs. Reloads whenever `version` changes (after any create/update/delete/comment).
export function useRecentActivity(version, limit = 8) {
  const [state, setState] = useState({ items: [], loading: true, error: null });

  useEffect(() => {
    let active = true;
    bugService
      .getRecentActivity(limit)
      .then((items) => active && setState({ items: Array.isArray(items) ? items : [], loading: false, error: null }))
      .catch((err) => active && setState((s) => ({ ...s, loading: false, error: err.message || 'Could not load activity.' })));
    return () => {
      active = false;
    };
  }, [version, limit]);

  return state;
}
