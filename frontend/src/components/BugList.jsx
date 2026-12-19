import { memo, useEffect, useState } from 'react';
import BugRow from './BugRow';
import './BugList.css';

// Shared "now" ticks once a minute, so ages stay fresh without each row running its own timer.
function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

export default memo(function BugList({ bugs, selectedId, onOpen }) {
  const now = useNow();
  return (
    <div className="buglist">
      <div className="buglist__head" aria-hidden="true">
        <span>Bug</span>
        <span>Status</span>
        <span>Priority</span>
        <span className="buglist__head-assignee">Assignee</span>
        <span className="buglist__head-age">Age</span>
      </div>
      <ul className="buglist__rows" aria-label="Bugs">
        {bugs.map((bug) => (
          <BugRow key={bug._id} bug={bug} selected={bug._id === selectedId} now={now} onOpen={onOpen} />
        ))}
      </ul>
    </div>
  );
});

export function BugListSkeleton({ rows = 6 }) {
  return (
    <div className="buglist" aria-busy="true" aria-label="Loading bugs">
      <div className="buglist__head" aria-hidden="true">
        <span>Bug</span>
        <span>Status</span>
        <span>Priority</span>
        <span className="buglist__head-assignee">Assignee</span>
        <span className="buglist__head-age">Age</span>
      </div>
      <ul className="buglist__rows" aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="bug-row bug-row--skeleton" style={{ '--i': i }}>
            <span className="bug-row__main">
              <span className="sk sk--title" style={{ width: `${55 - ((i * 13) % 25)}%` }} />
              <span className="sk sk--desc" style={{ width: `${78 - ((i * 17) % 30)}%` }} />
            </span>
            <span className="sk sk--pill" />
            <span className="sk sk--pill bug-row__assignee" />
            <span className="sk sk--age" />
          </li>
        ))}
      </ul>
      <p className="visually-hidden" role="status">
        Loading bugs…
      </p>
    </div>
  );
}

export function ListState({ tone = 'neutral', title, children, action }) {
  return (
    <div className={`list-state list-state--${tone}`} role={tone === 'error' ? 'alert' : undefined}>
      <h2 className="list-state__title">{title}</h2>
      <p className="list-state__body">{children}</p>
      {action && <div className="list-state__action">{action}</div>}
    </div>
  );
}
