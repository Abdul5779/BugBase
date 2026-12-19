import { memo } from 'react';
import './Avatar.css';

const TONES = 6;

function initials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

// Stable tone from the name, so a person always gets the same colour
function toneFor(name) {
  let h = 0;
  for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return h % TONES;
}

export default memo(function Avatar({ name, size = 'md' }) {
  if (!name) {
    return <span className={`avatar avatar--${size} avatar--empty`} aria-hidden="true" />;
  }
  return (
    <span className={`avatar avatar--${size} avatar--t${toneFor(name)}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
});
