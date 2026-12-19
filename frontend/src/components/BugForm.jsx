import { useState } from 'react';
import { PRIORITIES, STATUSES, TITLE_MAX, DESCRIPTION_MAX, statusLabel } from '../constants';
import { PriorityGlyph } from './PriorityTag';
import { StatusGlyph } from './StatusIndicator';
import './BugForm.css';

function Segmented({ legend, name, options, value, onChange, renderIcon, renderLabel = (o) => o }) {
  return (
    <fieldset className="segmented">
      <legend className="field__label">{legend}</legend>
      <div className="segmented__options">
        {options.map((option) => (
          <label key={option} className="segmented__option">
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            <span className="segmented__face">
              {renderIcon(option)}
              {renderLabel(option)}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// Create / edit form. It validates and hands clean data to onSubmit; the caller makes the API call.
// On a server error it stays open with the user's input and shows what went wrong.
export default function BugForm({ initialData, onSubmit, onCancel, mode = 'create' }) {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [priority, setPriority] = useState(initialData?.priority ?? 'Medium');
  const [status, setStatus] = useState(initialData?.status ?? 'Open');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const isEdit = mode === 'edit';

  const validate = () => {
    const errs = {};
    const t = title.trim();
    const d = description.trim();
    if (!t) errs.title = 'Add a short title.';
    else if (t.length > TITLE_MAX) errs.title = `Keep the title under ${TITLE_MAX} characters.`;
    if (!d) errs.description = 'Describe what happened and how to reproduce it.';
    else if (d.length > DESCRIPTION_MAX) errs.description = `Keep the description under ${DESCRIPTION_MAX} characters.`;
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      document.getElementById(errs.title ? 'bug-title' : 'bug-description')?.focus();
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), priority, status });
    } catch (err) {
      const serverErrors = {};
      for (const fe of err.errors || []) {
        const path = Array.isArray(fe.path) ? fe.path[0] : fe.path;
        if (path && fe.msg) serverErrors[path] = fe.msg;
      }
      setFieldErrors(serverErrors);
      setError(err.message || 'The bug could not be saved.');
      setSubmitting(false);
    }
  };

  return (
    <form className="panel__form" onSubmit={handleSubmit} noValidate>
      <div className="panel__body">
        {error && (
          <div className="alert" role="alert" style={{ marginBottom: 'var(--sp-5)' }}>
            {error}
          </div>
        )}

        <div className="field">
          <label className="field__label" htmlFor="bug-title">
            Title
          </label>
          <input
            id="bug-title"
            className="control control--title"
            type="text"
            value={title}
            maxLength={TITLE_MAX}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What's broken?"
            aria-invalid={!!fieldErrors.title}
            aria-describedby={fieldErrors.title ? 'bug-title-error' : undefined}
          />
          {fieldErrors.title && (
            <p id="bug-title-error" className="field__error">
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="bug-description">
            Description
          </label>
          <textarea
            id="bug-description"
            className="control"
            rows={7}
            value={description}
            maxLength={DESCRIPTION_MAX}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Steps to reproduce, what you expected, and what happened instead"
            aria-invalid={!!fieldErrors.description}
            aria-describedby="bug-description-hint"
          />
          <p id="bug-description-hint" className="field__hint">
            <span className={fieldErrors.description ? 'field__error' : undefined}>{fieldErrors.description}</span>
            <span>
              {description.length}/{DESCRIPTION_MAX}
            </span>
          </p>
        </div>

        <div className="field">
          <Segmented
            legend="Priority"
            name="priority"
            options={PRIORITIES}
            value={priority}
            onChange={setPriority}
            renderIcon={(p) => <PriorityGlyph priority={p} />}
          />
        </div>

        <div className="field">
          <Segmented
            legend="Status"
            name="status"
            options={STATUSES}
            value={status}
            onChange={setStatus}
            renderIcon={(s) => <StatusGlyph status={s} />}
            renderLabel={statusLabel}
          />
        </div>
      </div>

      <footer className="panel__footer">
        <span className="panel__footer-spacer" />
        <button type="button" className="btn btn--secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create bug'}
        </button>
      </footer>
    </form>
  );
}
