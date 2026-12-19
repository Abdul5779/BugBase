import { PRIORITIES, STATUSES } from '../constants';
import { EMPTY_FILTERS } from '../utils/filterBugs';

export default function FilterBar({ filters, onChange, shown, total }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  const active = filters.search || filters.status || filters.priority;

  return (
    <div className="filters">
      <input
        type="search"
        className="input search"
        placeholder="Search title or description…"
        value={filters.search}
        onChange={set('search')}
        aria-label="Search bugs"
      />
      <select className="input" value={filters.status} onChange={set('status')} aria-label="Filter by status">
        <option value="">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <select className="input" value={filters.priority} onChange={set('priority')} aria-label="Filter by priority">
        <option value="">All priorities</option>
        {PRIORITIES.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </select>
      {active && (
        <button type="button" className="btn btn-ghost" onClick={() => onChange(EMPTY_FILTERS)}>
          Clear
        </button>
      )}
      <span className="filters-count">
        Showing {shown} of {total}
      </span>
    </div>
  );
}
