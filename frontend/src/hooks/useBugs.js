import { useCallback, useEffect, useRef, useState } from 'react';
import { bugService } from '../services/bugService';

// Owns the bug list and every API call that changes it.
// Mutations update local state from the server's response, so there is no refetch round-trip.
export function useBugs() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const requestId = useRef(0);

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
  }, [fetchBugs]);

  const createBug = useCallback(async (data) => {
    const created = await bugService.createBug(data);
    setBugs((list) => [created, ...list]);
    return created;
  }, []);

  const updateBug = useCallback(async (id, data) => {
    const updated = await bugService.updateBug(id, data);
    setBugs((list) => list.map((b) => (b._id === id ? updated : b)));
    return updated;
  }, []);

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
    },
    [removeLocal],
  );

  return { bugs, loading, error, loadedOnce, reload, createBug, updateBug, deleteBug };
}
