// Must match the enums in backend/models/Bug.js
export const PRIORITIES = ['High', 'Medium', 'Low'];
export const STATUSES = ['Open', 'In Progress', 'Resolved'];

// Display labels (sentence case) for the API's status values
const STATUS_LABELS = { Open: 'Open', 'In Progress': 'In progress', Resolved: 'Resolved' };
export const statusLabel = (status) => STATUS_LABELS[status] ?? status;

export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 1000;
