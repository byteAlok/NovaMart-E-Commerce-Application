import { getConfig, getServiceBaseUrl } from '../config/loadConfig.js';
import { tokenStorage } from '../utils/tokenStorage.js';

export class ApiError extends Error {
  constructor(statusCode, code, message, details = []) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

let onUnauthorizedCallback = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorizedCallback = handler;
}

function buildUrl(serviceKey, path, query) {
  const baseUrl = getServiceBaseUrl(serviceKey);
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${baseUrl}${normalizedPath}`);

  if (query && typeof query === 'object') {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

export const httpClient = {
  async request(serviceKey, path, options = {}) {
    const {
      method = 'GET',
      body,
      query,
      headers = {},
      auth = true,
      useGuestFallback = false,
    } = options;

    const url = buildUrl(serviceKey, path, query);
    const requestHeaders = { ...headers };
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

    if (!isFormData && body !== undefined && !requestHeaders['Content-Type']) {
      requestHeaders['Content-Type'] = 'application/json';
    }

    let sentBearerToken = false;
    if (auth) {
      const token = tokenStorage.getToken();
      if (token) {
        requestHeaders.Authorization = `Bearer ${token}`;
        sentBearerToken = true;
      } else if (useGuestFallback) {
        requestHeaders['x-guest-id'] = tokenStorage.getOrCreateGuestId();
      }
    } else if (useGuestFallback) {
      requestHeaders['x-guest-id'] = tokenStorage.getOrCreateGuestId();
    }

    const { requestTimeoutMs } = getConfig();
    let response;
    try {
      response = await fetch(url, {
        method,
        headers: requestHeaders,
        body:
          body === undefined
            ? undefined
            : isFormData
              ? body
              : JSON.stringify(body),
        signal: AbortSignal.timeout(requestTimeoutMs),
      });
    } catch (err) {
      if (err?.name === 'TimeoutError') {
        throw new ApiError(504, 'TIMEOUT', `Request to ${serviceKey} timed out`);
      }
      throw new ApiError(
        503,
        'SERVICE_UNAVAILABLE',
        `Unable to reach ${serviceKey} service. Please check that the service is running.`,
      );
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const errorCode = payload?.error?.code || 'REQUEST_FAILED';
      const errorMessage =
        payload?.message || `Request failed with HTTP ${response.status}`;
      const errorDetails = payload?.error?.details || [];

      if (response.status === 401 && sentBearerToken && onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }

      throw new ApiError(response.status, errorCode, errorMessage, errorDetails);
    }

    return payload;
  },

  get(serviceKey, path, options = {}) {
    return this.request(serviceKey, path, { ...options, method: 'GET' });
  },

  post(serviceKey, path, body, options = {}) {
    return this.request(serviceKey, path, { ...options, method: 'POST', body });
  },

  put(serviceKey, path, body, options = {}) {
    return this.request(serviceKey, path, { ...options, method: 'PUT', body });
  },

  patch(serviceKey, path, body, options = {}) {
    return this.request(serviceKey, path, { ...options, method: 'PATCH', body });
  },

  delete(serviceKey, path, options = {}) {
    return this.request(serviceKey, path, { ...options, method: 'DELETE' });
  },
};
