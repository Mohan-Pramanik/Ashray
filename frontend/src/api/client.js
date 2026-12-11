// Single place where the frontend talks to the Ashray backend.
const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(errors, status) {
    super(errors[0] || 'Something went wrong');
    this.errors = errors;
    this.status = status;
  }
}

// Photos are stored as "Image/<file>" and PDFs as "<file>" (both served from /Image)
export const assetUrl = (path) =>
  path ? `${API_ORIGIN}/${String(path).replace(/^\/+/, '')}` : '';
export const rulesUrl = (filename) => (filename ? `${API_ORIGIN}/Image/${filename}` : '');

async function request(path, { method = 'GET', json, form } = {}) {
  const options = { method, credentials: 'include', headers: {} };
  if (json !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(json);
  } else if (form) {
    options.body = form; // the browser sets the multipart boundary
  }

  let res;
  try {
    res = await fetch(`${API_ORIGIN}/api${path}`, options);
  } catch {
    throw new ApiError(['Cannot reach the server. Check your connection and try again.'], 0);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }

  if (!res.ok) {
    throw new ApiError(data?.errors?.length ? data.errors : ['Something went wrong'], res.status);
  }
  return data;
}

export const api = {
  auth: {
    me: () => request('/auth/me'),
    login: (email, password) => request('/auth/login', { method: 'POST', json: { email, password } }),
    signup: (payload) => request('/auth/signup', { method: 'POST', json: payload }),
    logout: () => request('/auth/logout', { method: 'POST' }),
  },
  homes: {
    list: () => request('/homes'),
    get: (id) => request(`/homes/${id}`),
  },
  favourites: {
    list: () => request('/favourites'),
    add: (homeId) => request('/favourites', { method: 'POST', json: { homeId } }),
    remove: (homeId) => request(`/favourites/${homeId}`, { method: 'DELETE' }),
  },
  bookings: {
    list: () => request('/bookings'),
    create: (payload) => request('/bookings', { method: 'POST', json: payload }),
    cancel: (id) => request(`/bookings/${id}`, { method: 'DELETE' }),
  },
  host: {
    list: () => request('/host/homes'),
    create: (form) => request('/host/homes', { method: 'POST', form }),
    update: (id, form) => request(`/host/homes/${id}`, { method: 'PUT', form }),
    remove: (id) => request(`/host/homes/${id}`, { method: 'DELETE' }),
  },
};
