export const EMPTY_FILTERS = { search: '', status: '', priority: '' };

// Client-side filtering over the bugs fetched from the API
export function filterBugs(bugs, { search, status, priority }) {
  const term = search.trim().toLowerCase();
  return bugs.filter(
    (b) =>
      (!status || b.status === status) &&
      (!priority || b.priority === priority) &&
      (!term ||
        (b.title || '').toLowerCase().includes(term) ||
        (b.description || '').toLowerCase().includes(term)),
  );
}
