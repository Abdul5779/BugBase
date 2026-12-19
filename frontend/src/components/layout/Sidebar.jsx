import { memo } from 'react';
import { PRIORITIES, STATUSES, statusLabel } from '../../constants';
import { BrandMark, LayersIcon, MoonIcon, SunIcon } from '../icons';
import { StatusGlyph } from '../StatusIndicator';
import './Sidebar.css';

function NavItem({ active, onClick, icon, label, count }) {
  return (
    <button type="button" className="nav-item" aria-pressed={active} onClick={onClick}>
      <span className="nav-item__icon">{icon}</span>
      <span className="nav-item__label">{label}</span>
      {count !== undefined && <span className="nav-item__count">{count}</span>}
    </button>
  );
}

// Views and filters with live counts. Each item sets a filter; picking the active one again clears it.
export default memo(function Sidebar({
  stats,
  filters,
  onFilterChange,
  theme,
  onToggleTheme,
  onNavigate,
  userName,
  onUserNameChange,
}) {
  const setFilter = (patch) => {
    onFilterChange(patch);
    onNavigate?.();
  };

  return (
    <nav className="sidebar" aria-label="Bug views">
      <div className="sidebar__brand">
        <BrandMark />
        <span>BugBase</span>
      </div>

      <div className="sidebar__group">
        <NavItem
          active={!filters.status && !filters.priority}
          onClick={() => setFilter({ status: '', priority: '' })}
          icon={<LayersIcon />}
          label="All bugs"
          count={stats.total}
        />
      </div>

      <div className="sidebar__group" role="group" aria-labelledby="nav-status">
        <h2 id="nav-status" className="sidebar__heading">Status</h2>
        {STATUSES.map((s) => (
          <NavItem
            key={s}
            active={filters.status === s}
            onClick={() => setFilter({ status: filters.status === s ? '' : s })}
            icon={<StatusGlyph status={s} />}
            label={statusLabel(s)}
            count={stats.byStatus[s]}
          />
        ))}
      </div>

      <div className="sidebar__group" role="group" aria-labelledby="nav-priority">
        <h2 id="nav-priority" className="sidebar__heading">Priority</h2>
        {PRIORITIES.map((p) => (
          <NavItem
            key={p}
            active={filters.priority === p}
            onClick={() => setFilter({ priority: filters.priority === p ? '' : p })}
            icon={<span className={`rail-swatch rail-swatch--${p.toLowerCase()}`} />}
            label={p}
            count={stats.byPriority[p]}
          />
        ))}
      </div>

      <div className="sidebar__footer">
        <label className="sidebar__you">
          <span className="sidebar__you-label">Your name</span>
          <input
            className="control sidebar__you-input"
            type="text"
            value={userName}
            maxLength={60}
            placeholder="Anonymous"
            autoComplete="name"
            onChange={(e) => onUserNameChange(e.target.value)}
          />
          <span className="sidebar__you-hint">Shown on your comments and changes</span>
        </label>
        <button type="button" className="nav-item" onClick={onToggleTheme}>
          <span className="nav-item__icon">{theme === 'dark' ? <SunIcon /> : <MoonIcon />}</span>
          <span className="nav-item__label">{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
        </button>
      </div>
    </nav>
  );
});
