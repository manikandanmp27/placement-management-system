export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
const TOKEN_KEY = 'cpms_token';
const DEFAULT_REQUEST_TIMEOUT_MS = 65000;

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage access errors
  }
}

export function removeStoredToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage access errors
  }
}

async function request(endpoint, options = {}) {
  const { params, headers = {}, timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS, ...restOptions } = options;

  let url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  const token = getStoredToken();
  const defaultHeaders = {
    'Accept': 'application/json, text/plain, */*',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...headers,
  };

  if (restOptions.body && typeof restOptions.body === 'object' && !(restOptions.body instanceof FormData)) {
    defaultHeaders['Content-Type'] = 'application/json';
    restOptions.body = JSON.stringify(restOptions.body);
  }

  const controller = new AbortController();
  const timeoutId = timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetch(url, {
      headers: defaultHeaders,
      signal: controller.signal,
      ...restOptions,
    });

    const text = await response.text();
    let data;

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    } else {
      data = null;
    }

    if (!response.ok) {
      if (response.status === 401) {
        removeStoredToken();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('auth:unauthorized'));
        }
      }

      if (response.status === 502 || response.status === 503 || response.status === 504) {
        const wakeError = new Error(
          `Backend service is temporarily starting up (HTTP ${response.status}). If hosted on Render free tier, please wait 30–60 seconds and try again.`
        );
        wakeError.status = response.status;
        wakeError.isColdStart = true;
        throw wakeError;
      }

      let errorMessage = '';
      if (typeof data === 'string' && data.trim()) {
        errorMessage = data.trim();
      } else if (data && typeof data === 'object') {
        if (typeof data.message === 'string' && data.message.trim()) {
          errorMessage = data.message.trim();
        } else if (typeof data.error === 'string' && data.error.trim()) {
          errorMessage = data.error.trim();
        } else if (typeof data.detail === 'string' && data.detail.trim()) {
          errorMessage = data.detail.trim();
        }
      }

      if (!errorMessage) {
        errorMessage = `Request failed with status ${response.status} (${response.statusText})`;
      }

      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      const timeoutError = new Error(
        `Request timed out waiting for backend (${API_BASE_URL}). If your backend is waking up from sleep on Render, please wait a moment and try again.`
      );
      timeoutError.status = 0;
      timeoutError.isTimeout = true;
      timeoutError.isColdStart = true;
      throw timeoutError;
    }

    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      const netError = new Error(
        `Unable to connect to backend API (${API_BASE_URL}). If your backend is hosted on a free tier (e.g. Render), it may take 30–60 seconds to spin up from sleep. Please wait a moment and try again.`
      );
      netError.status = 0;
      netError.isColdStart = true;
      throw netError;
    }
    throw error;
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}

export async function checkBackendHealth(timeoutMs = 10000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const healthUrl = `${API_BASE_URL}/health`;

  try {
    const response = await fetch(healthUrl, {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      const err = new Error(`Health check returned HTTP ${response.status}`);
      err.status = response.status;
      throw err;
    }

    return await response.json().catch(() => ({ status: 'UP' }));
  } finally {
    clearTimeout(timeoutId);
  }
}

export const apiClient = {
  get: (endpoint, params = null, options = {}) => request(endpoint, { method: 'GET', params, ...options }),
  post: (endpoint, body = null, params = null, options = {}) => request(endpoint, { method: 'POST', body, params, ...options }),
  put: (endpoint, body = null, params = null, options = {}) => request(endpoint, { method: 'PUT', body, params, ...options }),
  delete: (endpoint, options = {}) => request(endpoint, { method: 'DELETE', ...options }),
};

export default apiClient;

