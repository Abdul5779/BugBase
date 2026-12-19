import Modal from './Modal';
import Badge from './Badge';
import { formatDate } from '../constants';

export default function BugDetails({ bug, onClose, onEdit, onDelete }) {
  return (
    <Modal title="Bug details" onClose={onClose} size="lg">
      <h3 className="details-title">{bug.title}</h3>
      <div className="details-badges">
        <Badge value={bug.priority} />
        <Badge value={bug.status} />
      </div>

      <section className="details-section">
        <h4>Description</h4>
        <p className="details-description">{bug.description}</p>
      </section>

      <dl className="details-meta">
        <div>
          <dt>Created</dt>
          <dd>{formatDate(bug.createdAt)}</dd>
        </div>
        <div>
          <dt>Last updated</dt>
          <dd>{formatDate(bug.updatedAt)}</dd>
        </div>
        <div>
          <dt>ID</dt>
          <dd className="mono">{bug._id}</dd>
        </div>
      </dl>

      <div className="modal-actions">
        <button type="button" className="btn btn-danger-ghost" onClick={() => onDelete(bug)}>
          Delete
        </button>
        <button type="button" className="btn btn-primary" onClick={() => onEdit(bug)}>
          Edit
        </button>
      </div>
    </Modal>
  );
}
