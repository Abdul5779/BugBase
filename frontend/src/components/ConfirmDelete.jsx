import Modal from './Modal';

export default function ConfirmDelete({ bug, onConfirm, onCancel, deleting }) {
  return (
    <Modal title="Delete bug" onClose={deleting ? () => {} : onCancel} size="sm">
      <p>
        Are you sure you want to delete <strong>“{bug.title}”</strong>? This cannot be undone.
      </p>
      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={deleting}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={deleting}>
          {deleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
}
