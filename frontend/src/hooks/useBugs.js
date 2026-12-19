import { useCallback, useEffect, useRef, useState } from 'react';
import { bugService } from '../services/bugService';

// Owns the bug list and every API call that changes it.
// Mutations update local state from the server's response, so there is no refetch round-trip.
// `version` increases after every change, so views that depend on history (recent activity) know to reload.
export function useBugs() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const [version, setVersion] = useState(0);
  const requestId = useRef(0);

  const bump = useCallback(() => setVersion((v) => v + 1), []);

  // Only the latest request may write state (guards StrictMode double-run and fast refreshes)
  const fetchBugs = useCallback(() => {
    const id = ++requestId.current;
    bugService
      .fetchAllBugs()
      .then((data) => {
        if (id !== requestId.current) return;
        setBugs(Array.isArray(data) ? data : []);
        setError(null);
        setLoadedOnce(true);
      })
      .catch((err) => {
        if (id === requestId.current) setError(err.message || 'Failed to load bugs.');
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchBugs();
    return () => {
      requestId.current += 1; // drop in-flight results on unmount
    };
  }, [fetchBugs]);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchBugs();
    bump();
  }, [fetchBugs, bump]);

  // Replace one bug with a fresher server copy (e.g. after a comment changes its count)
  const applyBug = useCallback(
    (updated) => {
      if (!updated?._id) return;
      setBugs((list) => list.map((b) => (b._id === updated._id ? updated : b)));
      bump();
    },
    [bump],
  );

  const createBug = useCallback(
    async (data) => {
      const created = await bugService.createBug(data);
      setBugs((list) => [created, ...list]);
      bump();
      return created;
    },
    [bump],
  );

  const updateBug = useCallback(
    async (id, data) => {
      const updated = await bugService.updateBug(id, data);
      setBugs((list) => list.map((b) => (b._id === id ? updated : b)));
      bump();
      return updated;
    },
    [bump],
  );

  const removeLocal = useCallback((id) => {
    setBugs((list) => list.filter((b) => b._id !== id));
  }, []);

  const deleteBug = useCallback(
    async (id) => {
      try {
        await bugService.deleteBug(id);
      } catch (err) {
        // Already gone on the server: reflect that locally, but still report it
        if (err.status === 404) removeLocal(id);
        throw err;
      }
      removeLocal(id);
      bump();
    },
    [removeLocal, bump],
  );

  return { bugs, loading, error, loadedOnce, version, reload, applyBug, createBug, updateBug, deleteBug };
}
