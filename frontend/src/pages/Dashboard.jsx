import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { useBugs } from '../hooks/useBugs';
import { useToasts } from '../hooks/useToasts';
import { useTheme } from '../hooks/useTheme';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { EMPTY_FILTERS, filterBugs } from '../utils/filterBugs';
import { bugStats } from '../utils/bugStats';
import AppShell from '../components/layout/AppShell';
import Sidebar from '../components/layout/Sidebar';
import Toolbar from '../components/Toolbar';
import StatusSplitBar from '../components/StatusSplitBar';
import BugList, { BugListSkeleton, ListState } from '../components/BugList';
import SidePanel from '../components/SidePanel';
import BugForm from '../components/BugForm';
import BugDetails from '../components/BugDetails';
import ConfirmDelete from '../components/ConfirmDelete';
import Toasts from '../components/Toasts';
import InsightsRail from '../components/insights/InsightsRail';
import { PlusIcon } from '../components/icons';
import './Dashboard.css';

const PANEL_TITLES = { view: 'Bug details', edit: 'Edit bug', create: 'New bug' };

export default function Dashboard() {
  const { bugs, loading, error, loadedOnce, version, reload, applyBug, createBug, updateBug, deleteBug } = useBugs();
  const { toasts, notify, dismiss } = useToasts();
  const { theme, toggleTheme } = useTheme();
  const { name: userName, setName: setUserName } = useCurrentUser();

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  // panel: { mode: 'view' | 'edit' | 'create', id? }
  const [panel, setPanel] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);

  // Typing stays responsive: filtering uses a deferred copy of the search text
  const deferredSearch = useDeferredValue(filters.search);
  const stats = useMemo(() => bugStats(bugs), [bugs]);
  const { status, priority } = filters;
  const visibleBugs = useMemo(
    () => filterBugs(bugs, { status, priority, search: deferredSearch }),
    [bugs, status, priority, deferredSearch],
  );

  // Look bugs up by id so the panel always shows the latest server copy
  const panelBug = panel?.id ? bugs.find((b) => b._id === panel.id) : null;
  const pendingDeleteBug = pendingDeleteId ? bugs.find((b) => b._id === pendingDeleteId) : null;

  const changeFilters = useCallback((patch) => setFilters((f) => ({ ...f, ...patch })), []);
  const clearFilters = useCallback(() => setFilters(EMPTY_FILTERS), []);
  const searchFor = useCallback((text) => setFilters({ ...EMPTY_FILTERS, search: text }), []);

  // Suggestions for the form, from existing bugs
  const suggestions = useMemo(() => {
    const assignees = new Set();
    const components = new Set();
    for (const b of bugs) {
      if (b.assignee) assignees.add(b.assignee);
      if (b.component) components.add(b.component);
    }
    const sort = (s) => [...s].sort((a, b) => a.localeCompare(b));
    return { assignees: sort(assignees), components: sort(components) };
  }, [bugs]);

  const onCommentAdded = useCallback(
    (updatedBug) => {
      applyBug(updatedBug);
      notify('success', 'Comment added');
    },
    [applyBug, notify],
  );

  const openBug = useCallback((id) => setPanel({ mode: 'view', id }), []);
  const openCreate = useCallback(() => setPanel({ mode: 'create' }), []);
  const closePanel = useCallback(() => setPanel(null), []);

  // Errors propagate to the form, which stays open and shows them
  const withSaving = async (fn) => {
    setSaving(true);
    try {
      return await fn();
    } finally {
      setSaving(false);
    }
  };

  const handleCreate = (data) =>
    withSaving(async () => {
      const created = await createBug(data);
      setPanel({ mode: 'view', id: created._id });
      notify('success', 'Bug created');
    });

  const handleUpdate = (data) =>
    withSaving(async () => {
      const id = panel.id;
      await updateBug(id, data);
      setPanel({ mode: 'view', id });
      notify('success', 'Changes saved');
    });

  const handleDelete = async () => {
    const id = pendingDeleteId;
    setDeleting(true);
    try {
      await deleteBug(id);
      notify('success', 'Bug deleted');
    } catch (err) {
      notify('error', err.message || 'Could not delete the bug.');
    } finally {
      setDeleting(false);
      setPendingDeleteId(null);
      setPanel((p) => (p?.id === id ? null : p));
    }
  };

  const renderList = () => {
    if (loading && !loadedOnce) return <BugListSkeleton />;

    if (error && !loadedOnce) {
      return (
        <div className="buglist">
          <ListState
            tone="error"
            title="The bug list didn't load"
            action={
              <button type="button" className="btn btn--primary" onClick={reload}>
                Try again
              </button>
            }
          >
            {error}
          </ListState>
        </div>
      );
    }

    if (bugs.length === 0) {
      return (
        <div className="buglist">
          <ListState
            title="No bugs reported yet"
            action={
              <button type="button" className="btn btn--primary" onClick={openCreate}>
                <PlusIcon />
                Report the first bug
              </button>
            }
          >
            When something breaks, log it here with a priority so the team knows what to fix first.
          </ListState>
        </div>
      );
    }

    if (visibleBugs.length === 0) {
      return (
        <div className="buglist">
          <ListState
            title="No bugs match these filters"
            action={
              <button type="button" className="btn btn--secondary" onClick={clearFilters}>
                Clear filters
              </button>
            }
          >
            Try a different search, or widen the status and priority filters.
          </ListState>
        </div>
      );
    }

    return <BugList bugs={visibleBugs} selectedId={panel?.id} onOpen={openBug} />;
  };

  return (
    <AppShell
      sidebar={(closeMenu) => (
        <Sidebar
          stats={stats}
          filters={filters}
          onFilterChange={changeFilters}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigate={closeMenu}
          userName={userName}
          onUserNameChange={setUserName}
        />
      )}
    >
      <Toolbar
        filters={filters}
        onFilterChange={changeFilters}
        onClear={clearFilters}
        shown={visibleBugs.length}
        total={bugs.length}
        loading={loading}
        onRefresh={reload}
        onCreate={openCreate}
      />

      {error && loadedOnce && (
        <div className="alert" role="alert" style={{ marginBottom: 'var(--sp-4)' }}>
          Refresh failed: {error}
        </div>
      )}

      {loadedOnce && <StatusSplitBar stats={stats} />}

      <div className="dash">
        <div className="dash__main">{renderList()}</div>
        {loadedOnce && (
          <aside className="dash__rail" aria-label="Insights">
            <InsightsRail bugs={bugs} version={version} onOpenBug={openBug} onSearch={searchFor} />
          </aside>
        )}
      </div>

      {panel && (panel.mode === 'create' || panelBug) && (
        <SidePanel
          title={PANEL_TITLES[panel.mode]}
          onClose={closePanel}
          busy={deleting || saving}
          initialFocus={panel.mode === 'view' ? undefined : '#bug-title'}
        >
          {panel.mode === 'create' && (
            <BugForm mode="create" onSubmit={handleCreate} onCancel={closePanel} suggestions={suggestions} />
          )}
          {panel.mode === 'edit' && (
            <BugForm
              key={panelBug._id}
              mode="edit"
              initialData={panelBug}
              onSubmit={handleUpdate}
              onCancel={() => setPanel({ mode: 'view', id: panelBug._id })}
              suggestions={suggestions}
            />
          )}
          {panel.mode === 'view' && (
            <BugDetails
              key={panelBug._id}
              bug={panelBug}
              version={version}
              userName={userName.trim() || 'Anonymous'}
              onEdit={() => setPanel({ mode: 'edit', id: panelBug._id })}
              onDelete={() => setPendingDeleteId(panelBug._id)}
              onCommentAdded={onCommentAdded}
            />
          )}
        </SidePanel>
      )}
      {pendingDeleteBug && (
        <ConfirmDelete
          bug={pendingDeleteBug}
          deleting={deleting}
          onConfirm={handleDelete}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}

      <Toasts toasts={toasts} onDismiss={dismiss} />
    </AppShell>
  );
}
