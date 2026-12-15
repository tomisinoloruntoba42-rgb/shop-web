import { API_URL } from './config';

const TOKEN_KEY = 'shop.token';

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch { /* storage unavailable: the user simply stays logged out */ }
}

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  const token = getToken();
  const isFile = typeof Blob !== 'undefined' && body instanceof Blob;
  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      signal,
      headers: {
        // A File/Blob is sent as it is, with its own type. Anything else is sent as JSON.
        ...(body ? { 'Content-Type': isFile ? body.type : 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? (isFile ? body : JSON.stringify(body)) : undefined,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.');
  }

  if (res.status === 204) return null;
  const json = await res.json().catch(() => null);

  if (!res.ok) {
    // A rejected token means the session ended: let the app log out
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth:expired'));
    throw new ApiError(res.status, json?.error || 'Something went wrong', json?.details);
  }
  return json;
}

// Turns any error into a sentence that can be shown to the person
export function errorMessage(err) {
  if (!(err instanceof ApiError)) return 'Something went wrong. Try again.';
  if (err.details && typeof err.details === 'object') {
    const parts = Object.entries(err.details).map(([field, msgs]) => `${field}: ${[].concat(msgs).join(', ')}`);
    if (parts.length) return `${err.message}. ${parts.join('; ')}`;
  }
  return err.message;
}
