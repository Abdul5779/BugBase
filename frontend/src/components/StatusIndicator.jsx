import { memo } from 'react';
import { statusLabel } from '../constants';
import './indicators.css';

// Status is encoded by shape as well as colour: hollow ring, half ring, filled ring with check.
export const StatusGlyph = memo(function StatusGlyph({ status, size = 14 }) {
  return (
    <svg className={`status-glyph status-glyph--${slug(status)}`} width={size} height={size} viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      {status === 'Resolved' ? (
        <>
          <circle cx="7" cy="7" r="6" fill="currentColor" />
          <path d="m4.4 7.2 1.8 1.8 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <circle cx="7" cy="7" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
          {status === 'In Progress' && <path d="M7 3.25a3.75 3.75 0 0 1 0 7.5Z" fill="currentColor" />}
        </>
      )}
    </svg>
  );
});

export default memo(function StatusIndicator({ status }) {
  return (
    <span className="status">
      <StatusGlyph status={status} />
      <span>{statusLabel(status)}</span>
    </span>
  );
});

function slug(value) {
  return String(value).toLowerCase().replace(/\s+/g, '-');
}
