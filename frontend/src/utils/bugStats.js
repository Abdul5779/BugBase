import { PRIORITIES, STATUSES } from '../constants';

// Counts by status and priority in a single pass over the list.
export function bugStats(bugs) {
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  const byPriority = Object.fromEntries(PRIORITIES.map((p) => [p, 0]));
  for (const bug of bugs) {
    if (bug.status in byStatus) byStatus[bug.status] += 1;
    if (bug.priority in byPriority) byPriority[bug.priority] += 1;
  }
  return { total: bugs.length, byStatus, byPriority };
}
