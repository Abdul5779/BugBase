import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { bugService } from '../services/bugService';
import { EMPTY_FILTERS, filterBugs } from '../utils/filterBugs';
import StatsCards from '../components/StatsCards';
import FilterBar from '../components/FilterBar';
import BugTable from '../components/BugTable';
import BugForm from '../components/BugForm';
import BugDetails from '../components/BugDetails';
import ConfirmDelete from '../components/ConfirmDelete';
import Toasts from '../components/Toasts';

export default function Dashboard() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  // { type: 'create' | 'edit' | 'view' | 'delete', bug? }
  const [modal, setModal] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const toastId = useRef(0);

  const visibleBugs = useMemo(() => filterBugs(bugs, filters), [bugs, filters]);

  const notify = useCallback((type, message) => {
    toastId.current += 1;
    setToasts((list) => [...list, { id: toastId.current, type, message }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  // Fetch bugs from the API; returns a cancel function so a stale result is ignored
  const fetchBugs = useCallback(() => {
    let active = true;
    bugService
      .fetchAllBugs()
      .then((data) => {
        if (!active) return;
        setBugs(Array.isArray(data) ? data : []);
        setLoadError(null);
      })
      .catch((err) => {
        if (active) setLoadError(err.message || 'Failed to load bugs.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Initial load (loading already starts as true)
  useEffect(() => fetchBugs(), [fetchBugs]);

  // Manual refresh / retry
  const loadBugs = () => {
    setLoading(true);
    setLoadError(null);
    fetchBugs();
  };

  const closeModal = useCallback(() => setModal(null), []);
  const openCreate = () => setModal({ type: 'create' });
  const openView = (bug) => setModal({ type: 'view', bug });
  const openEdit = (bug) => setModal({ type: 'edit', bug });
  const openDelete = (bug) => setModal({ type: 'delete', bug });

  // Errors are re-thrown so the form stays open and shows them
  const handleCreate = async (data) => {
    const created = await bugService.createBug(data);
    setBugs((list) => [created, ...list]);
    setModal(null);
    notify('success', `Bug “${created.title}” created.`);
  };

  const handleUpdate = async (id, data) => {
    const updated = await bugService.updateBug(id, data);
    setBugs((list) => list.map((b) => (b._id === id ? updated : b)));
    setModal(null);
    notify('success', `Bug “${updated.title}” updated.`);
  };

  const handleDelete = async (bug) => {
    setDeleting(true);
    try {
      await bugService.deleteBug(bug._id);
      setBugs((list) => list.filter((b) => b._id !== bug._id));
      setModal(null);
      notify('success', `Bug “${bug.title}” deleted.`);
    } catch (err) {
      notify('error', err.message || 'Failed to delete bug.');
      if (err.status === 404) {
        // Already gone on the server: drop it locally too
        setBugs((list) => list.filter((b) => b._id !== bug._id));
        setModal(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  const renderContent = () => {
    if (loading && bugs.length === 0) {
      return (
        <div className="state state-loading" role="status">
          <span className="spinner" aria-hidden="true" />
          <p>Loading bugs…</p>
        </div>
      );
    }

    if (loadError && bugs.length === 0) {
      return (
        <div className="state state-error" role="alert">
          <h3>Couldn’t load bugs</h3>
          <p>{loadError}</p>
          <button type="button" className="btn btn-primary" onClick={loadBugs}>
            Retry
          </button>
        </div>
      );
    }

    if (bugs.length === 0) {
      return (
        <div className="state state-empty">
          <h3>No bugs yet</h3>
          <p>Nothing has been reported. Create the first bug to start tracking.</p>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            + Create your first bug
          </button>
        </div>
      );
    }

    return (
      <>
        <FilterBar filters={filters} onChange={setFilters} shown={visibleBugs.length} total={bugs.length} />
        {visibleBugs.length === 0 ? (
          <div className="state state-empty">
            <h3>No bugs match your filters</h3>
            <p>Try a different search term or clear the filters.</p>
            <button type="button" className="btn btn-secondary" onClick={() => setFilters(EMPTY_FILTERS)}>
              Clear filters
            </button>
          </div>
        ) : (
          <BugTable bugs={visibleBugs} onView={openView} onEdit={openEdit} onDelete={openDelete} />
        )}
      </>
    );
  };

  return (
    <>
      <div className="toolbar">
        <div>
          <h1 className="page-title">Bug dashboard</h1>
          <p className="page-subtitle">Track, triage and resolve reported issues.</p>
        </div>
        <div className="toolbar-actions">
          <button type="button" className="btn btn-secondary" onClick={loadBugs} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            + New bug
          </button>
        </div>
      </div>

      {loadError && bugs.length > 0 && (
        <div className="alert alert-error">
          Refresh failed: {loadError}{' '}
          <button type="button" className="link-btn" onClick={loadBugs}>
            Try again
          </button>
        </div>
      )}

      {(bugs.length > 0 || (!loading && !loadError)) && <StatsCards bugs={bugs} />}

      <section className="panel">{renderContent()}</section>

      {modal?.type === 'create' && <BugForm mode="create" onSubmit={handleCreate} onCancel={closeModal} />}

      {modal?.type === 'edit' && (
        <BugForm
          key={modal.bug._id}
          mode="edit"
          initialData={modal.bug}
          onSubmit={(data) => handleUpdate(modal.bug._id, data)}
          onCancel={closeModal}
        />
      )}

      {modal?.type === 'view' && (
        <BugDetails bug={modal.bug} onClose={closeModal} onEdit={openEdit} onDelete={openDelete} />
      )}

      {modal?.type === 'delete' && (
        <ConfirmDelete
          bug={modal.bug}
          deleting={deleting}
          onConfirm={() => handleDelete(modal.bug)}
          onCancel={closeModal}
        />
      )}

      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
