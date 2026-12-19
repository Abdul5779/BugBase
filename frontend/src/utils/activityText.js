import { statusLabel } from '../constants';

const FIELD_LABELS = {
  title: 'title',
  description: 'description',
  priority: 'priority',
  status: 'status',
  assignee: 'assignee',
  component: 'component',
  tags: 'tags',
  stepsToReproduce: 'steps to reproduce',
  environment: 'environment',
};

// Short verb for an activity entry, e.g. "resolved", "reported", "commented on"
export function activityVerb(entry) {
  switch (entry.type) {
    case 'created':
      return 'reported';
    case 'commented':
      return 'commented on';
    case 'deleted':
      return 'deleted';
    default: {
      const changes = entry.changes || [];
      const status = changes.find((c) => c.field === 'status');
      if (status) {
        if (status.to === 'Resolved') return 'resolved';
        if (status.to === 'In Progress') return 'started';
        if (status.to === 'Open') return 'reopened';
      }
      if (changes.length === 1 && changes[0].field === 'assignee') return changes[0].to ? 'assigned' : 'unassigned';
      if (changes.length === 1 && changes[0].field === 'priority') return 'reprioritised';
      return 'edited';
    }
  }
}

function show(field, value) {
  if (value === null || value === undefined || value === '') return 'none';
  if (Array.isArray(value)) return value.join(', ');
  if (field === 'status') return statusLabel(value);
  const text = String(value);
  return text.length > 60 ? `${text.slice(0, 57)}…` : text;
}

// One line per field change, for the bug's History tab
export function describeChange({ field, from, to }) {
  const label = FIELD_LABELS[field] || field;
  if (field === 'description' || field === 'stepsToReproduce') return `updated the ${label}`;
  if (from === null || from === undefined) return `set ${label} to ${show(field, to)}`;
  if (to === null || to === undefined) return `cleared ${label}`;
  return `changed ${label} from ${show(field, from)} to ${show(field, to)}`;
}
