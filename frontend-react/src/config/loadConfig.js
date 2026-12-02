const REQUIRED_SERVICES = [
  'auth',
  'userProfile',
  'sellerProfile',
  'product',
  'cart',
  'checkout',
  'payment',
  'orderHistory',
];

let runtimeConfig = null;

function normalizeConfig(raw) {
  if (!raw || typeof raw !== 'object' || !raw.services || typeof raw.services !== 'object') {
    throw new Error('Invalid config.json: missing "services" object');
  }

  const normalizedServices = {};
  for (const key of REQUIRED_SERVICES) {
    const value = raw.services[key];
    if (typeof value !== 'string' || !value.trim()) {
      throw new Error(`Invalid config.json: missing base URL for service "${key}"`);
    }
    normalizedServices[key] = value.trim().replace(/\/+$/, '');
  }

  return {
    appName: raw.appName || import.meta.env?.VITE_APP_NAME || 'NovaMart',
    requestTimeoutMs: Number(raw.requestTimeoutMs) || 10000,
    services: normalizedServices,
  };
}

/**
 * Loads runtime backend URL configuration from public/config/config.json before React renders.
 */
export async function loadConfig() {
  const configPath = import.meta.env?.VITE_RUNTIME_CONFIG_PATH || '/config/config.json';
  const response = await fetch(configPath, {
    method: 'GET',
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Failed to load runtime config from ${configPath} (HTTP ${response.status})`);
  }

  const raw = await response.json();
  runtimeConfig = normalizeConfig(raw);
  return runtimeConfig;
}

export function getConfig() {
  if (!runtimeConfig) {
    throw new Error('Runtime configuration has not been loaded yet. Call loadConfig() first.');
  }
  return runtimeConfig;
}

export function getServiceBaseUrl(serviceKey) {
  const cfg = getConfig();
  const baseUrl = cfg.services[serviceKey];
  if (!baseUrl) {
    throw new Error(`Unknown backend service key: "${serviceKey}"`);
  }
  return baseUrl;
}

/**
 * Resolves relative asset URLs (e.g. /uploads/...) against the owning microservice's runtime base URL.
 */
export function resolveAssetUrl(serviceKey, url) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) {
    return url;
  }
  const baseUrl = getServiceBaseUrl(serviceKey);
  const normalizedPath = url.startsWith('/') ? url : `/${url}`;
  return `${baseUrl}${normalizedPath}`;
}
