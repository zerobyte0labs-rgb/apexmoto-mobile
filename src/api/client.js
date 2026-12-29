import axios from 'axios';
import { API_URL, REQUEST_TIMEOUT_MS } from '../config';

// One Axios instance for the whole app. It talks to the existing Express API (ecommerce-backend).
export const client = axios.create({
  baseURL: API_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

// ---- JWT handling ---------------------------------------------------------------------------
// AuthContext tells this module which token is active. Every request then carries
// `Authorization: Bearer <token>`, which is what the backend's authMiddleware expects.
let authToken = null;
let onUnauthorized = null;

export const setAuthToken = (token) => { authToken = token || null; };
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

client.interceptors.request.use((config) => {
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`;
  return config;
});

// ---- Errors ---------------------------------------------------------------------------------
// Every failure becomes an ApiError with a `kind` the screens can react to and a message that is
// safe to show to the user.
export class ApiError extends Error {
  constructor(kind, message, status = null) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind; // 'network' | 'timeout' | 'unauthorized' | 'rate_limited' | 'validation' | 'conflict' | 'not_found' | 'server' | 'unknown'
    this.status = status;
  }
}

export function toApiError(error) {
  if (error instanceof ApiError) return error;

  if (!error.response) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' || /timeout/i.test(error.message || '')) {
      return new ApiError('timeout', 'The server took too long to answer. Check your connection and try again.');
    }
    return new ApiError('network', `Cannot reach the server (${API_URL}). Is the backend running, and is this device on the same Wi-Fi network as your computer?`);
  }

  const { status, data } = error.response;
  const serverMessage = data && typeof data === 'object' ? data.message : null;
  const details = data && Array.isArray(data.errors) ? ` ${data.errors.join(' ')}` : '';

  if (status === 401) return new ApiError('unauthorized', serverMessage || 'Please log in again.', status);
  if (status === 404) return new ApiError('not_found', serverMessage || 'Not found.', status);
  if (status === 409) return new ApiError('conflict', serverMessage || 'This already exists.', status);
  if (status === 429) return new ApiError('rate_limited', serverMessage || 'Too many requests. Please wait a few minutes and try again.', status);
  if (status >= 400 && status < 500) return new ApiError('validation', `${serverMessage || 'The request was rejected.'}${details}`, status);
  if (status >= 500) return new ApiError('server', 'The server had a problem. Please try again in a moment.', status);
  return new ApiError('unknown', serverMessage || 'Something went wrong.', status);
}

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error);
    // A 401 on a request that carried our token means it expired or is invalid: sign out.
    if (apiError.kind === 'unauthorized' && error.config?.headers?.Authorization && onUnauthorized) {
      onUnauthorized(apiError);
    }
    return Promise.reject(apiError);
  }
);
