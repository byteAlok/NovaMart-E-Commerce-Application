const LEVEL_PRIORITY = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordhash',
  'otp',
  'otphash',
  'token',
  'accesstoken',
  'jwt',
  'secret',
  'authorization',
  'x-internal-api-key',
]);

/**
 * Redacts sensitive fields recursively before structured logging.
 */
function sanitizeMeta(value) {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.map(sanitizeMeta);
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      stack: process.env.NODE_ENV === 'production' ? undefined : value.stack,
    };
  }
  if (typeof value === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (SENSITIVE_KEYS.has(k.toLowerCase())) {
        clean[k] = '[REDACTED]';
      } else {
        clean[k] = sanitizeMeta(v);
      }
    }
    return clean;
  }
  return value;
}

function getConfiguredLevel() {
  const level = (process.env.LOG_LEVEL || 'info').toLowerCase();
  return Object.prototype.hasOwnProperty.call(LEVEL_PRIORITY, level) ? level : 'info';
}

function log(level, message, meta = {}) {
  const configured = getConfiguredLevel();
  if (LEVEL_PRIORITY[level] > LEVEL_PRIORITY[configured]) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    service: process.env.SERVICE_NAME || 'backend-auth-service',
    message,
    ...sanitizeMeta(meta),
  };

  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  error: (message, meta) => log('error', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  info: (message, meta) => log('info', message, meta),
  debug: (message, meta) => log('debug', message, meta),
};
