import { memo } from 'react';
import './indicators.css';

const LEVEL = { Low: 1, Medium: 2, High: 3 };

// Three ascending bars, filled up to the priority level, plus the word.
export const PriorityGlyph = memo(function PriorityGlyph({ priority }) {
  const level = LEVEL[priority] ?? 0;
  return (
    <svg className={`priority-glyph priority-glyph--${String(priority).toLowerCase()}`} width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={1 + i * 4.5}
          y={9 - i * 3.5}
          width="3"
          height={4 + i * 3.5}
          rx="0.75"
          fill={i < level ? 'currentColor' : 'var(--line-strong)'}
        />
      ))}
    </svg>
  );
});

export default memo(function PriorityTag({ priority }) {
  return (
    <span className="priority">
      <PriorityGlyph priority={priority} />
      <span>{priority}</span>
    </span>
  );
});
