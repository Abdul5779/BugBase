import { useState } from 'react';
import { CloseIcon } from './icons';
import './TagInput.css';

// Tags as removable chips. Add with Enter or a comma (or by leaving the field); Backspace on empty removes the last.
export default function TagInput({ id, value, onChange, max = 10, maxLength = 30, describedBy }) {
  const [draft, setDraft] = useState('');
  const full = value.length >= max;

  const commit = (raw) => {
    const parts = raw.split(',').map((t) => t.trim().slice(0, maxLength)).filter(Boolean);
    if (parts.length === 0) return;
    const next = [...value];
    for (const tag of parts) {
      if (next.length >= max) break;
      if (!next.some((t) => t.toLowerCase() === tag.toLowerCase())) next.push(tag);
    }
    onChange(next);
    setDraft('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commit(draft);
    } else if (e.key === 'Backspace' && draft === '' && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="tag-input control" onClick={(e) => e.currentTarget.querySelector('input')?.focus()}>
      {value.map((tag) => (
        <span key={tag} className="tag tag--removable">
          {tag}
          <button
            type="button"
            className="tag__remove"
            onClick={() => onChange(value.filter((t) => t !== tag))}
            aria-label={`Remove tag ${tag}`}
          >
            <CloseIcon size={10} />
          </button>
        </span>
      ))}
      <input
        id={id}
        className="tag-input__field"
        value={draft}
        disabled={full}
        maxLength={maxLength}
        placeholder={full ? `Up to ${max} tags` : value.length ? '' : 'Type a tag and press Enter'}
        onChange={(e) => (e.target.value.includes(',') ? commit(e.target.value) : setDraft(e.target.value))}
        onKeyDown={onKeyDown}
        onBlur={() => commit(draft)}
        aria-describedby={describedBy}
      />
    </div>
  );
}
