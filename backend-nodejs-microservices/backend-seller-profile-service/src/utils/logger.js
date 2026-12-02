const LEVEL_PRIORITY = { error: 0, warn: 1, info: 2, debug: 3 };
const SENSITIVE_KEYS = new Set([
  'password',
  'token',
  'secret',
  'authorization',
  'accountnumber',
  'bankaccountnumber',
  'taxid',
  'aws_secret_access_key',
  'aws_access_key_id',
]);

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
      clean[k] = SENSITIVE_KEYS.has(k.toLowerCase()) ? '[REDACTED]' : sanitizeMeta(v);
    }
    return clean;
  }
  return value;
}

function log(level, message, meta = {}) {
  const configured = (process.env.LOG_LEVEL || 'info').toLowerCase();
  const maxPriority = Object.prototype.hasOwnProperty.call(LEVEL_PRIORITY, configured)
    ? LEVEL_PRIORITY[configured]
    : LEVEL_PRIORITY.info;

  if (LEVEL_PRIORITY[level] > maxPriority) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    service: process.env.SERVICE_NAME || 'backend-seller-profile-service',
    message,
    ...sanitizeMeta(meta),
  };

  const line = JSON.stringify(entry);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

export const logger = {
  error: (message, meta) => log('error', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  info: (message, meta) => log('info', message, meta),
  debug: (message, meta) => log('debug', message, meta),
};
