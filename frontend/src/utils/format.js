const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
const dateFmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

const UNITS = [
  ['year', 365 * 24 * 3600, 'y'],
  ['month', 30 * 24 * 3600, 'mo'],
  ['week', 7 * 24 * 3600, 'w'],
  ['day', 24 * 3600, 'd'],
  ['hour', 3600, 'h'],
  ['minute', 60, 'm'],
];

function toDate(value) {
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

// { short: '2d', long: '2 days ago' }, used for the compact age column with an accessible label
export function relativeAge(value, now = Date.now()) {
  const date = toDate(value);
  if (!date) return { short: '—', long: 'unknown' };
  const seconds = Math.round((date.getTime() - now) / 1000);
  const abs = Math.abs(seconds);
  for (const [unit, size, suffix] of UNITS) {
    if (abs >= size) {
      const n = Math.round(seconds / size);
      return { short: `${Math.abs(n)}${suffix}`, long: rtf.format(n, unit) };
    }
  }
  return { short: 'now', long: 'just now' };
}

export function formatDateTime(value) {
  const date = toDate(value);
  return date ? dateFmt.format(date) : '—';
}
