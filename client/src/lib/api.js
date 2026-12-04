import axios from 'axios';

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:3000')
    .trim()
    .replace(/\/+$/, ''),
  headers: {
    Accept: 'application/json',
  },
});

export async function apiGet(path, { signal } = {}) {
  try {
    const response = await api.get(path, { signal });
    return response.data;
  } catch (error) {
    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
      const canceled = new Error('Request aborted.');
      canceled.name = 'AbortError';
      throw canceled;
    }

    const serverMessage = error.response?.data?.message;
    const message = Array.isArray(serverMessage)
      ? serverMessage.join(' ')
      : serverMessage || error.message || 'The request failed.';

    throw new Error(message);
  }
}
