import Modal from './Modal';

export default function ConfirmDelete({ bug, onConfirm, onCancel, deleting }) {
  return (
    <Modal title="Delete this bug?" onClose={deleting ? () => {} : onCancel} initialFocus="[data-autofocus]">
      <p className="modal__body">
        <strong>{bug.title}</strong> will be removed for everyone. This can't be undone.
      </p>
      <div className="modal__actions">
        <button type="button" className="btn btn--secondary" onClick={onCancel} disabled={deleting} data-autofocus>
          Keep bug
        </button>
        <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={deleting}>
          {deleting ? 'Deleting…' : 'Delete bug'}
        </button>
      </div>
    </Modal>
  );
}
