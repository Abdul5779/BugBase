export const EMPTY_FILTERS = { search: '', status: '', priority: '' };

// Client-side filtering over the bugs fetched from the API
export function filterBugs(bugs, { search, status, priority }) {
  const term = search.trim().toLowerCase();
  return bugs.filter(
    (b) =>
      (!status || b.status === status) &&
      (!priority || b.priority === priority) &&
      (!term || searchText(b).includes(term)),
  );
}

// Everything search can match: title, description, assignee, component and tags
const cache = new WeakMap();
function searchText(bug) {
  let text = cache.get(bug);
  if (text === undefined) {
    text = [bug.title, bug.description, bug.assignee, bug.component, ...(bug.tags || [])]
      .filter(Boolean)
      .join('\n')
      .toLowerCase();
    cache.set(bug, text);
  }
  return text;
}
