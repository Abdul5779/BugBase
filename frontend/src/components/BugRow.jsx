import { memo } from 'react';
import StatusIndicator from './StatusIndicator';
import PriorityTag from './PriorityTag';
import Avatar from './Avatar';
import { CommentIcon } from './icons';
import { relativeAge } from '../utils/format';

const MAX_TAGS = 2;

// One bug. Memoised: re-renders only when this bug, its selection or `now` changes.
export default memo(function BugRow({ bug, selected, now, onOpen }) {
  const age = relativeAge(bug.createdAt, now);
  const tags = bug.tags || [];
  const comments = bug.commentCount || 0;
  const hasMeta = tags.length > 0 || comments > 0 || bug.component;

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
          {hasMeta && (
            <span className="bug-row__meta">
              {bug.component && <span className="bug-row__component">{bug.component}</span>}
              {tags.slice(0, MAX_TAGS).map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
              {tags.length > MAX_TAGS && <span className="tag">+{tags.length - MAX_TAGS}</span>}
              {comments > 0 && (
                <span className="bug-row__comments">
                  <CommentIcon size={13} />
                  {comments}
                  <span className="visually-hidden">{comments === 1 ? 'comment' : 'comments'}</span>
                </span>
              )}
            </span>
          )}
        </span>
        <span className="bug-row__status">
          <StatusIndicator status={bug.status} />
        </span>
        <span className="bug-row__priority">
          <PriorityTag priority={bug.priority} />
        </span>
        <span className="bug-row__assignee">
          <Avatar name={bug.assignee} size="sm" />
          <span className={bug.assignee ? 'bug-row__assignee-name' : 'bug-row__assignee-name is-empty'}>
            {bug.assignee || 'Unassigned'}
          </span>
        </span>
        <span className="bug-row__age" title={age.long}>
          <span aria-hidden="true">{age.short}</span>
          <span className="visually-hidden">Reported {age.long}</span>
        </span>
      </button>
    </li>
  );
});
