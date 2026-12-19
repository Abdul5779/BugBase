// Base URL of the Express backend. Set VITE_API_URL in frontend/.env to override.
const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const API_URL = `${API_BASE}/api`;
const BUGS_URL = `${API_URL}/bugs`;

// Name sent with changes so history can say who did what (no login in BugBase)
let actorName = '';
export function setActorName(name) {
  actorName = (name || '').trim().slice(0, 60);
}

// Error carrying the backend's message, HTTP status and any validation errors.
export class ApiError extends Error {
  constructor(message, status, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request(url, options = {}) {
  const method = options.method || 'GET';
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (method !== 'GET' && actorName) headers['X-Actor-Name'] = actorName;

  let response;
  try {
    response = await fetch(url, { ...options, method, headers });
  } catch {
    throw new ApiError(`Can't reach the BugBase API at ${API_BASE}. Start the backend and try again.`, 0);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errors = Array.isArray(data?.errors) ? data.errors : [];
    const detail = errors.map((e) => e.msg).filter(Boolean).join(' ');
    const message = data?.message
      ? detail ? `${data.message}: ${detail}` : data.message
      : `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, errors);
  }

  return data;
}

const json = (method, body) => ({ method, body: JSON.stringify(body) });

export const bugService = {
  fetchAllBugs: () => request(BUGS_URL),
  getBug: (id) => request(`${BUGS_URL}/${id}`),
  createBug: (data) => request(BUGS_URL, json('POST', data)),
  updateBug: (id, data) => request(`${BUGS_URL}/${id}`, json('PUT', data)),
  deleteBug: (id) => request(`${BUGS_URL}/${id}`, { method: 'DELETE' }),

  getComments: (id) => request(`${BUGS_URL}/${id}/comments`),
  // Returns { comment, bug } where bug carries the new commentCount
  addComment: (id, body) => request(`${BUGS_URL}/${id}/comments`, json('POST', { body, author: actorName || undefined })),

  getBugActivity: (id) => request(`${BUGS_URL}/${id}/activity`),
  getRecentActivity: (limit = 10) => request(`${API_URL}/activity?limit=${limit}`),
};
