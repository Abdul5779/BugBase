import StatusIndicator from './StatusIndicator';
import PriorityTag from './PriorityTag';
import { EditIcon, TrashIcon } from './icons';
import { formatDateTime, relativeAge } from '../utils/format';
import './BugDetails.css';

export default function BugDetails({ bug, onEdit, onDelete }) {
  const reported = relativeAge(bug.createdAt);
  const updated = relativeAge(bug.updatedAt);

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
            <div>
              <dt>Reported</dt>
              <dd>
                <time dateTime={bug.createdAt} title={formatDateTime(bug.createdAt)}>
                  {reported.long}
                </time>
              </dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>
                <time dateTime={bug.updatedAt} title={formatDateTime(bug.updatedAt)}>
                  {updated.long}
                </time>
              </dd>
            </div>
            <div className="details__meta-wide">
              <dt>Bug ID</dt>
              <dd className="details__id">{bug._id}</dd>
            </div>
          </dl>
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
