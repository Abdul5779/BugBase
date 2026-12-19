import { useState } from 'react';
import Modal from './Modal';
import { PRIORITIES, STATUSES, TITLE_MAX, DESCRIPTION_MAX } from '../constants';

// Create / edit form. It only validates and hands the data to onSubmit;
// the caller (Dashboard) makes the API call, so a save happens exactly once.
export default function BugForm({ initialData, onSubmit, onCancel, mode = 'create' }) {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [priority, setPriority] = useState(initialData?.priority ?? 'Medium');
  const [status, setStatus] = useState(initialData?.status ?? 'Open');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEdit = mode === 'edit';

  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = 'Title is required.';
    else if (title.trim().length > TITLE_MAX) errs.title = `Title cannot exceed ${TITLE_MAX} characters.`;
    if (!description.trim()) errs.description = 'Description is required.';
    else if (description.trim().length > DESCRIPTION_MAX)
      errs.description = `Description cannot exceed ${DESCRIPTION_MAX} characters.`;
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
      });
    } catch (err) {
      // Keep the form open with the user's input and show the server's reason
      const serverFieldErrors = {};
      for (const fe of err.errors || []) {
        const path = Array.isArray(fe.path) ? fe.path[0] : fe.path;
        if (path && fe.msg) serverFieldErrors[path] = fe.msg;
      }
      setFieldErrors(serverFieldErrors);
      setError(err.message || 'Failed to save bug.');
      setIsSubmitting(false);
    }
  };

  return (
    <Modal title={isEdit ? 'Edit bug' : 'New bug'} onClose={isSubmitting ? () => {} : onCancel}>
      <form onSubmit={handleSubmit} noValidate>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="field">
          <label htmlFor="bug-title">Title</label>
          <input
            id="bug-title"
            className={`input ${fieldErrors.title ? 'input-invalid' : ''}`}
            type="text"
            value={title}
            maxLength={TITLE_MAX}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Short summary of the problem"
            autoFocus
          />
          {fieldErrors.title && <p className="field-error">{fieldErrors.title}</p>}
        </div>

        <div className="field">
          <label htmlFor="bug-description">Description</label>
          <textarea
            id="bug-description"
            className={`input ${fieldErrors.description ? 'input-invalid' : ''}`}
            rows={5}
            value={description}
            maxLength={DESCRIPTION_MAX}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Steps to reproduce, expected and actual behaviour"
          />
          <div className="field-meta">
            {fieldErrors.description ? <p className="field-error">{fieldErrors.description}</p> : <span />}
            <span className="char-count">
              {description.length}/{DESCRIPTION_MAX}
            </span>
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="bug-priority">Priority</label>
            <select id="bug-priority" className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="bug-status">Status</label>
            <select id="bug-status" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create bug'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
