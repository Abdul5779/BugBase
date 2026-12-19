const Activity = require('../models/Activity');

const TRACKED_FIELDS = [
  'title', 'description', 'priority', 'status',
  'assignee', 'component', 'tags', 'stepsToReproduce', 'environment',
];

// Name of whoever made the change, from the optional X-Actor-Name header
function actorFrom(req) {
  const raw = req.get('X-Actor-Name');
  const name = typeof raw === 'string' ? raw.trim().slice(0, 60) : '';
  return name || 'Anonymous';
}

function normalise(value) {
  if (value === undefined || value === null || value === '') return null;
  if (Array.isArray(value)) return value.length ? [...value] : null;
  return value;
}

function same(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => v === b[i]);
  return a === b;
}

// Field-level differences between two plain bug objects (only tracked fields that really changed)
function diffChanges(before, after) {
  const changes = [];
  for (const field of TRACKED_FIELDS) {
    const from = normalise(before[field]);
    const to = normalise(after[field]);
    if (!same(from, to)) changes.push({ field, from, to });
  }
  return changes;
}

// Best effort: history must never break the change itself
async function logActivity({ bug, type, actor, changes }) {
  try {
    await Activity.create({
      bug: bug._id,
      bugTitle: bug.title,
      actor,
      type,
      changes: changes && changes.length ? changes : undefined,
    });
  } catch (err) {
    console.error('Failed to record activity:', err.message);
  }
}

module.exports = { actorFrom, diffChanges, logActivity, TRACKED_FIELDS };
