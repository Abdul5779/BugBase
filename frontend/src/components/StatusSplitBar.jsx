import { memo } from 'react';
import { STATUSES, statusLabel } from '../constants';
import { StatusGlyph } from './StatusIndicator';
import './StatusSplitBar.css';

// One proportional bar showing how the whole list splits across statuses.
export default memo(function StatusSplitBar({ stats }) {
  const { total, byStatus } = stats;
  const summary = STATUSES.map((s) => `${byStatus[s]} ${statusLabel(s).toLowerCase()}`).join(', ');

  return (
    <section className="split" aria-label={`Status summary: ${summary}`}>
      <div className="split__bar" aria-hidden="true">
        {total === 0 ? (
          <span className="split__seg split__seg--empty" />
        ) : (
          STATUSES.map((s) =>
            byStatus[s] > 0 ? (
              <span
                key={s}
                className={`split__seg split__seg--${s.toLowerCase().replace(/\s+/g, '-')}`}
                style={{ flexGrow: byStatus[s] }}
              />
            ) : null,
          )
        )}
      </div>
      <ul className="split__legend">
        {STATUSES.map((s) => (
          <li key={s}>
            <StatusGlyph status={s} size={12} />
            <span className="split__count">{byStatus[s]}</span>
            <span className="split__label">{statusLabel(s)}</span>
          </li>
        ))}
        {total > 0 && (
          <li className="split__share">{Math.round((byStatus.Resolved / total) * 100)}% resolved</li>
        )}
      </ul>
    </section>
  );
});
