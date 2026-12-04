const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000')
  .trim()
  .replace(/\/+$/, '');

export async function apiGet(path, { signal } = {}) {
  const response = await fetch(API_BASE_URL + path, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  const responseText = await response.text();
  let payload = null;

  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      payload = { message: responseText };
    }
  }

  if (!response.ok) {
    const serverMessage = payload?.message;
    const message = Array.isArray(serverMessage)
      ? serverMessage.join(' ')
      : serverMessage || 'The request failed with status ' + response.status + '.';

    throw new Error(message);
  }

  return payload;
}