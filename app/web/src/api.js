const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh-token', '/auth/logout'];

async function rawRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const message = typeof body === 'string' ? body : body.message || body.error || 'Request failed';
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }

  return body;
}

async function request(path, options = {}) {
  try {
    return await rawRequest(path, options);
  } catch (error) {
    const isAuthEndpoint = AUTH_ENDPOINTS.some((endpoint) => path.startsWith(endpoint));
    if ((error.status === 401 || error.status === 403) && !isAuthEndpoint) {
      try {
        await rawRequest('/auth/refresh-token', { method: 'POST' });
      } catch (_) {
        throw error;
      }
      return rawRequest(path, options);
    }
    throw error;
  }
}

export const api = {
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  refreshToken: () => request('/auth/refresh-token', { method: 'POST' }),

  createContest: (data) => request('/contest/create', { method: 'POST', body: JSON.stringify(data) }),
  getContest: (code) => request(`/contest/${code}`),
  joinContest: (code) => request(`/contest/${code}/join`, { method: 'POST' }),
  leaveContest: (code) => request(`/contest/${code}/leave`, { method: 'POST' }),
  getStandings: (code) => request(`/contest/${code}/standings`),
  uploadProblem: (code, problemData) =>
    request(`/contest/${code}/uploadProblem`, { method: 'POST', body: JSON.stringify({ problemData }) }),

  runCode: (code, problemId, data) =>
    request(`/submissions/${code}/problems/${problemId}/run`, { method: 'POST', body: JSON.stringify(data) }),
  submitCode: (code, problemId, data) =>
    request(`/submissions/${code}/problems/${problemId}/submit`, { method: 'POST', body: JSON.stringify(data) }),
  listSubmissions: (code, problemId) => request(`/submissions/${code}/problems/${problemId}/submissions`),
  getJob: (jobId) => request(`/submissions/jobs/${jobId}`),
};
