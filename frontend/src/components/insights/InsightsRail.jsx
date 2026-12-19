import { memo, useMemo } from 'react';
import { useRecentActivity } from '../../hooks/useRecentActivity';
import { relativeAge } from '../../utils/format';
import { activityVerb } from '../../utils/activityText';
import { statusLabel } from '../../constants';
import Avatar from '../Avatar';
import './InsightsRail.css';

const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };
const isOpen = (b) => b.status !== 'Resolved';

// Unresolved High bugs first, then the oldest unresolved bugs
function pickNeedsAttention(bugs, limit = 5) {
  return bugs
    .filter(isOpen)
    .sort((a, b) => {
      const highA = a.priority === 'High' ? 0 : 1;
      const highB = b.priority === 'High' ? 0 : 1;
      if (highA !== highB) return highA - highB;
      const age = new Date(a.createdAt) - new Date(b.createdAt);
      return age !== 0 ? age : PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    })
    .slice(0, limit);
}

function openByComponent(bugs) {
  const counts = new Map();
  for (const b of bugs) {
    if (!isOpen(b)) continue;
    const key = b.component || '';
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([component, count]) => ({ component, count }))
    .sort((a, b) => b.count - a.count || a.component.localeCompare(b.component));
}

function Section({ title, meta, children }) {
  return (
    <section className="rail-section">
      <header className="rail-section__head">
        <h2 className="rail-section__title">{title}</h2>
        {meta && <span className="rail-section__meta">{meta}</span>}
      </header>
      {children}
    </section>
  );
}

function NeedsAttention({ bugs, onOpenBug }) {
  const items = useMemo(() => pickNeedsAttention(bugs), [bugs]);
  const openHigh = useMemo(() => bugs.filter((b) => isOpen(b) && b.priority === 'High').length, [bugs]);

  return (
    <Section title="Needs attention" meta={openHigh ? `${openHigh} high open` : null}>
      {items.length === 0 ? (
        <p className="rail-empty">Nothing urgent. Every bug is resolved.</p>
      ) : (
        <ul className="attention">
          {items.map((b) => (
            <li key={b._id}>
              <button type="button" className="attention__item" data-priority={b.priority} onClick={() => onOpenBug(b._id)}>
                <span className="attention__title">{b.title}</span>
                <span className="attention__meta">
                  {b.priority} priority, {statusLabel(b.status).toLowerCase()} for {relativeAge(b.createdAt).long.replace(' ago', '')}
                  {b.assignee ? `, ${b.assignee}` : ', unassigned'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function RecentActivity({ version, bugIds, onOpenBug }) {
  const { items, loading, error } = useRecentActivity(version);

  let body;
  if (loading && items.length === 0) {
    body = (
      <ul className="activity" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <li key={i} className="activity__item">
            <span className="sk sk--avatar" />
            <span className="activity__text">
              <span className="sk sk--title" style={{ width: `${70 - i * 12}%` }} />
              <span className="sk sk--desc" style={{ width: '30%' }} />
            </span>
          </li>
        ))}
      </ul>
    );
  } else if (error && items.length === 0) {
    body = <p className="rail-empty">Activity couldn't load. {error}</p>;
  } else if (items.length === 0) {
    body = <p className="rail-empty">No activity yet. Changes and comments will show up here.</p>;
  } else {
    body = (
      <ul className="activity">
        {items.map((a) => {
          const exists = bugIds.has(a.bug);
          return (
            <li key={a._id} className="activity__item">
              <Avatar name={a.actor} size="sm" />
              <span className="activity__text">
                <span>
                  <strong className="activity__actor">{a.actor}</strong> {activityVerb(a)}{' '}
                  {exists ? (
                    <button type="button" className="activity__bug" onClick={() => onOpenBug(a.bug)}>
                      {a.bugTitle}
                    </button>
                  ) : (
                    <span className="activity__bug activity__bug--gone">{a.bugTitle}</span>
                  )}
                </span>
                <time className="activity__time" dateTime={a.createdAt}>
                  {relativeAge(a.createdAt).long}
                </time>
              </span>
            </li>
          );
        })}
      </ul>
    );
  }

  return <Section title="Recent activity">{body}</Section>;
}

function ComponentBreakdown({ bugs, onSearch }) {
  const rows = useMemo(() => openByComponent(bugs), [bugs]);
  const max = rows.length ? rows[0].count : 0;

  return (
    <Section title="Open by component">
      {rows.length === 0 ? (
        <p className="rail-empty">No open bugs to group.</p>
      ) : (
        <ul className="breakdown">
          {rows.map(({ component, count }) => (
            <li key={component || '(none)'}>
              <button
                type="button"
                className="breakdown__row"
                onClick={() => component && onSearch(component)}
                disabled={!component}
                title={component ? `Search for ${component}` : undefined}
              >
                <span className="breakdown__label">{component || 'No component'}</span>
                <span className="breakdown__count">{count}</span>
                <span className="breakdown__bar" aria-hidden="true">
                  <span style={{ width: `${(count / max) * 100}%` }} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export default memo(function InsightsRail({ bugs, version, onOpenBug, onSearch }) {
  const bugIds = useMemo(() => new Set(bugs.map((b) => b._id)), [bugs]);
  return (
    <div className="rail">
      <NeedsAttention bugs={bugs} onOpenBug={onOpenBug} />
      <RecentActivity version={version} bugIds={bugIds} onOpenBug={onOpenBug} />
      <ComponentBreakdown bugs={bugs} onSearch={onSearch} />
    </div>
  );
});
