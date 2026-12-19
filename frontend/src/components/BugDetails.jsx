import { useState } from 'react';
import StatusIndicator from './StatusIndicator';
import PriorityTag from './PriorityTag';
import Avatar from './Avatar';
import Tabs from './Tabs';
import { EditIcon, TrashIcon } from './icons';
import { useBugThread } from '../hooks/useBugThread';
import { formatDateTime, relativeAge } from '../utils/format';
import { activityVerb, describeChange } from '../utils/activityText';
import { LIMITS } from '../constants';
import './BugDetails.css';

function When({ value }) {
  return (
    <time dateTime={value} title={formatDateTime(value)}>
      {relativeAge(value).long}
    </time>
  );
}

function CommentComposer({ userName, onSubmit }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const submit = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError(null);
    try {
      await onSubmit(body);
      setText('');
    } catch (err) {
      setError(err.message || 'The comment was not posted.');
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      className="composer"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label className="visually-hidden" htmlFor="comment-body">
        Add a comment
      </label>
      <textarea
        id="comment-body"
        className="control composer__input"
        rows={3}
        value={text}
        maxLength={LIMITS.comment}
        placeholder="Add a comment"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            submit();
          }
        }}
      />
      {error && <p className="field__error">{error}</p>}
      <div className="composer__bar">
        <span className="composer__as">
          Commenting as <strong>{userName}</strong>
        </span>
        <button type="submit" className="btn btn--secondary" disabled={!text.trim() || sending}>
          {sending ? 'Posting…' : 'Comment'}
        </button>
      </div>
    </form>
  );
}

function ThreadState({ loading, error, children }) {
  if (loading) {
    return (
      <p className="thread-note" role="status">
        Loading…
      </p>
    );
  }
  if (error) {
    return (
      <p className="thread-note thread-note--error" role="alert">
        {error}
      </p>
    );
  }
  return children;
}

function CommentList({ comments }) {
  if (comments.length === 0) {
    return <p className="thread-note">No comments yet. Add context, a workaround or a question for the team.</p>;
  }
  return (
    <ol className="comments">
      {comments.map((c) => (
        <li key={c._id} className="comment">
          <Avatar name={c.author} />
          <div className="comment__main">
            <div className="comment__meta">
              <strong>{c.author}</strong>
              <span className="comment__time">
                <When value={c.createdAt} />
              </span>
            </div>
            <p className="comment__body">{c.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function HistoryList({ activity }) {
  if (activity.length === 0) {
    return <p className="thread-note">No history recorded for this bug.</p>;
  }
  return (
    <ol className="history">
      {activity.map((a) => {
        const changes = a.type === 'updated' ? a.changes || [] : [];
        return (
          <li key={a._id} className="history__item">
            <Avatar name={a.actor} size="sm" />
            <div className="history__main">
              <p>
                <strong>{a.actor}</strong>{' '}
                {a.type === 'updated' && changes.length === 1
                  ? describeChange(changes[0])
                  : a.type === 'created'
                    ? 'reported this bug'
                    : a.type === 'commented'
                      ? 'commented'
                      : activityVerb(a)}
              </p>
              {changes.length > 1 && (
                <ul className="history__changes">
                  {changes.map((ch) => (
                    <li key={ch.field}>{describeChange(ch)}</li>
                  ))}
                </ul>
              )}
              <span className="history__time">
                <When value={a.createdAt} />
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function BugDetails({ bug, version, userName, onEdit, onDelete, onCommentAdded }) {
  const thread = useBugThread(bug._id, version);
  const [tab, setTab] = useState('comments');
  const commentCount = thread.loading ? bug.commentCount || 0 : thread.comments.length;

  const addComment = async (body) => {
    const updatedBug = await thread.addComment(body);
    onCommentAdded?.(updatedBug);
  };

  const facts = [
    {
      label: 'Assignee',
      value: bug.assignee ? (
        <span className="details__person">
          <Avatar name={bug.assignee} size="sm" />
          {bug.assignee}
        </span>
      ) : (
        <span className="details__none">Unassigned</span>
      ),
    },
    { label: 'Component', value: bug.component || <span className="details__none">None</span> },
    { label: 'Reported', value: <When value={bug.createdAt} /> },
    { label: 'Last updated', value: <When value={bug.updatedAt} /> },
  ];

  return (
    <>
      <div className="panel__body">
        <article className="details">
          <div className="details__head" data-priority={bug.priority}>
            <h3 className="details__title">{bug.title}</h3>
            <div className="details__facts">
              <StatusIndicator status={bug.status} />
              <PriorityTag priority={bug.priority} />
            </div>
          </div>

          <p className="details__description">{bug.description}</p>

          <dl className="details__meta">
            {facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
            {bug.environment && (
              <div className="details__meta-wide">
                <dt>Environment</dt>
                <dd>{bug.environment}</dd>
              </div>
            )}
            {bug.tags?.length > 0 && (
              <div className="details__meta-wide">
                <dt>Tags</dt>
                <dd className="details__tags">
                  {bug.tags.map((t) => (
                    <span key={t} className="tag">
                      {t}
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>

          {bug.stepsToReproduce && (
            <section className="details__steps">
              <h4>Steps to reproduce</h4>
              <p>{bug.stepsToReproduce}</p>
            </section>
          )}

          <div className="details__thread">
            <Tabs
              label="Bug discussion"
              active={tab}
              onChange={setTab}
              tabs={[
                { id: 'comments', label: `Comments${commentCount ? ` (${commentCount})` : ''}` },
                { id: 'history', label: 'History' },
              ]}
            >
              <ThreadState loading={thread.loading} error={thread.error}>
                {tab === 'comments' ? (
                  <>
                    <CommentList comments={thread.comments} />
                    <CommentComposer userName={userName} onSubmit={addComment} />
                  </>
                ) : (
                  <HistoryList activity={thread.activity} />
                )}
              </ThreadState>
            </Tabs>
          </div>

          <p className="details__id">Bug ID {bug._id}</p>
        </article>
      </div>

      <footer className="panel__footer">
        <button type="button" className="btn btn--danger-quiet" onClick={onDelete}>
          <TrashIcon />
          Delete bug
        </button>
        <span className="panel__footer-spacer" />
        <button type="button" className="btn btn--primary" onClick={onEdit}>
          <EditIcon />
          Edit
        </button>
      </footer>
    </>
  );
}
