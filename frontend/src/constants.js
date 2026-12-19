// Must match the enums in backend/models/Bug.js
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['Open', 'In Progress', 'Resolved'];

export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 1000;

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}
