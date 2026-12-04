import axios from 'axios';

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:3000').trim().replace(/\/+$/, ''),
  headers: { Accept: 'application/json' },
});
function getErrorMessage(error) {
  const message = error.response?.data?.message;
  return Array.isArray(message) ? message.join(' ') : message || error.message || 'The request failed.';
}
function normalizeError(error) {
  if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
    const canceled = new Error('Request aborted.');
    canceled.name = 'AbortError';
    return canceled;
  }
  return new Error(getErrorMessage(error));
}
export async function apiGet(path, { signal } = {}) {
  try { return (await api.get(path, { signal })).data; }
  catch (error) { throw normalizeError(error); }
}
export async function apiPost(path, data, { signal, authenticated = false } = {}) {
  try {
    const token = authenticated ? localStorage.getItem('library_access_token') : null;
    const response = await api.post(path, data, {
      signal,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) { throw normalizeError(error); }
}
