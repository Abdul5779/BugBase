// Base URL of the Express backend. Set VITE_API_URL in frontend/.env to override.
const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const BUGS_URL = `${API_BASE}/api/bugs`;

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
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    });
  } catch {
    throw new ApiError(`Cannot reach the BugBase API at ${API_BASE}. Is the backend running?`, 0);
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

function fetchAllBugs() {
  return request(BUGS_URL);
}

function createBug(bugData) {
  return request(BUGS_URL, { method: 'POST', body: JSON.stringify(bugData) });
}

function updateBug(id, bugData) {
  return request(`${BUGS_URL}/${id}`, { method: 'PUT', body: JSON.stringify(bugData) });
}

function deleteBug(id) {
  return request(`${BUGS_URL}/${id}`, { method: 'DELETE' });
}

export const bugService = {
  fetchAllBugs,
  createBug,
  updateBug,
  deleteBug,
};
