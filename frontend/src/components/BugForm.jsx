import { useState } from 'react';
import { PRIORITIES, STATUSES, TITLE_MAX, DESCRIPTION_MAX, LIMITS, statusLabel } from '../constants';
import { PriorityGlyph } from './PriorityTag';
import { StatusGlyph } from './StatusIndicator';
import TagInput from './TagInput';
import './BugForm.css';

const NO_SUGGESTIONS = { assignees: [], components: [] };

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
export default function BugForm({ initialData, onSubmit, onCancel, mode = 'create', suggestions = NO_SUGGESTIONS }) {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [priority, setPriority] = useState(initialData?.priority ?? 'Medium');
  const [status, setStatus] = useState(initialData?.status ?? 'Open');
  const [assignee, setAssignee] = useState(initialData?.assignee ?? '');
  const [component, setComponent] = useState(initialData?.component ?? '');
  const [tags, setTags] = useState(initialData?.tags ?? []);
  const [steps, setSteps] = useState(initialData?.stepsToReproduce ?? '');
  const [environment, setEnvironment] = useState(initialData?.environment ?? '');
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
      // Empty optional fields are sent as '' so an edit can clear them
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        assignee: assignee.trim(),
        component: component.trim(),
        tags,
        stepsToReproduce: steps.trim(),
        environment: environment.trim(),
      });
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

        <h3 className="form-section">Basics</h3>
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

        <h3 className="form-section">
          Details <span className="form-section__hint">optional</span>
        </h3>
        <div className="field-row">
          <div className="field">
            <label className="field__label" htmlFor="bug-assignee">
              Assignee
            </label>
            <input
              id="bug-assignee"
              className="control"
              type="text"
              list="bug-assignee-options"
              value={assignee}
              maxLength={LIMITS.assignee}
              onChange={(e) => setAssignee(e.target.value)}
              placeholder="Unassigned"
              autoComplete="off"
              aria-invalid={!!fieldErrors.assignee}
            />
            <datalist id="bug-assignee-options">
              {suggestions.assignees.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
            {fieldErrors.assignee && <p className="field__error">{fieldErrors.assignee}</p>}
          </div>
          <div className="field">
            <label className="field__label" htmlFor="bug-component">
              Component
            </label>
            <input
              id="bug-component"
              className="control"
              type="text"
              list="bug-component-options"
              value={component}
              maxLength={LIMITS.component}
              onChange={(e) => setComponent(e.target.value)}
              placeholder="e.g. Checkout"
              autoComplete="off"
              aria-invalid={!!fieldErrors.component}
            />
            <datalist id="bug-component-options">
              {suggestions.components.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            {fieldErrors.component && <p className="field__error">{fieldErrors.component}</p>}
          </div>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="bug-tags">
            Tags
          </label>
          <TagInput
            id="bug-tags"
            value={tags}
            onChange={setTags}
            max={LIMITS.tags}
            maxLength={LIMITS.tag}
            describedBy="bug-tags-hint"
          />
          <p id="bug-tags-hint" className="field__hint">
            <span className={fieldErrors.tags ? 'field__error' : undefined}>
              {fieldErrors.tags || 'Press Enter or comma to add'}
            </span>
            <span>
              {tags.length}/{LIMITS.tags}
            </span>
          </p>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="bug-steps">
            Steps to reproduce
          </label>
          <textarea
            id="bug-steps"
            className="control control--compact"
            rows={4}
            value={steps}
            maxLength={LIMITS.stepsToReproduce}
            onChange={(e) => setSteps(e.target.value)}
            placeholder={'1. Go to…\n2. Click…\n3. See the error'}
            aria-invalid={!!fieldErrors.stepsToReproduce}
          />
          {fieldErrors.stepsToReproduce && <p className="field__error">{fieldErrors.stepsToReproduce}</p>}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="bug-environment">
            Environment
          </label>
          <input
            id="bug-environment"
            className="control"
            type="text"
            value={environment}
            maxLength={LIMITS.environment}
            onChange={(e) => setEnvironment(e.target.value)}
            placeholder="e.g. Production, Chrome 131, Windows 11"
            aria-invalid={!!fieldErrors.environment}
          />
          {fieldErrors.environment && <p className="field__error">{fieldErrors.environment}</p>}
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
