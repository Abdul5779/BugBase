import { useEffect, useRef } from 'react';
import { CloseIcon, PlusIcon, RefreshIcon, SearchIcon } from './icons';
import { statusLabel } from '../constants';
import './Toolbar.css';

const TITLES = { Open: 'Open bugs', 'In Progress': 'In progress', Resolved: 'Resolved bugs' };

function isTypingTarget(el) {
  return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
}

export default function Toolbar({ filters, onFilterChange, onClear, shown, total, loading, onRefresh, onCreate }) {
  const searchRef = useRef(null);

  // "/" focuses search from anywhere that isn't a text field
  useEffect(() => {
    const onKey = (e) => {
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !isTypingTarget(document.activeElement) &&
        !document.querySelector('[aria-modal="true"]')
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const title = TITLES[filters.status] ?? 'All bugs';
  const chips = [
    filters.status && { key: 'status', label: `Status: ${statusLabel(filters.status)}` },
    filters.priority && { key: 'priority', label: `Priority: ${filters.priority}` },
  ].filter(Boolean);
  const hasFilters = chips.length > 0 || filters.search.trim() !== '';

  return (
    <div className="toolbar">
      <div className="toolbar__head">
        <div>
          <h1 className="toolbar__title">{title}</h1>
          <p className="toolbar__meta" aria-live="polite">
            {hasFilters ? `Showing ${shown} of ${total}` : `${total} ${total === 1 ? 'bug' : 'bugs'} tracked`}
          </p>
        </div>
        <div className="toolbar__actions">
          <button
            type="button"
            className="btn btn--icon"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh list"
            title="Refresh list"
          >
            <RefreshIcon className={loading ? 'spin' : undefined} />
          </button>
          <button type="button" className="btn btn--primary" onClick={onCreate}>
            <PlusIcon />
            New bug
          </button>
        </div>
      </div>

      <div className="toolbar__filters">
        <label className="search">
          <span className="visually-hidden">Search bugs</span>
          <SearchIcon className="search__icon" />
          <input
            ref={searchRef}
            type="search"
            className="control search__input"
            placeholder="Search titles and descriptions"
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            onKeyDown={(e) => e.key === 'Escape' && e.currentTarget.blur()}
          />
          {!filters.search && <kbd className="kbd search__kbd" aria-hidden="true">/</kbd>}
        </label>

        {chips.map((c) => (
          <span key={c.key} className="chip">
            {c.label}
            <button
              type="button"
              className="chip__remove"
              onClick={() => onFilterChange({ [c.key]: '' })}
              aria-label={`Remove filter ${c.label}`}
            >
              <CloseIcon size={12} />
            </button>
          </span>
        ))}

        {hasFilters && (
          <button type="button" className="btn btn--quiet" onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
