import { memo } from 'react';
import StatusIndicator from './StatusIndicator';
import PriorityTag from './PriorityTag';
import { relativeAge } from '../utils/format';

// One bug. Memoised: re-renders only when this bug, its selection or `now` changes.
export default memo(function BugRow({ bug, selected, now, onOpen }) {
  const age = relativeAge(bug.createdAt, now);
  return (
    <li>
      <button
        type="button"
        className="bug-row"
        data-priority={bug.priority}
        aria-current={selected || undefined}
        onClick={() => onOpen(bug._id)}
      >
        <span className="bug-row__main">
          <span className="bug-row__title">{bug.title}</span>
          <span className="bug-row__desc">{bug.description}</span>
        </span>
        <span className="bug-row__status">
          <StatusIndicator status={bug.status} />
        </span>
        <span className="bug-row__priority">
          <PriorityTag priority={bug.priority} />
        </span>
        <span className="bug-row__age" title={age.long}>
          <span aria-hidden="true">{age.short}</span>
          <span className="visually-hidden">Reported {age.long}</span>
        </span>
      </button>
    </li>
  );
});
