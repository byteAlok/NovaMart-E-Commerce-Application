import pg from 'pg';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

const { Pool } = pg;

let pool = null;

export function getSqlPool() {
  if (!pool) {
    pool = new Pool({
      host: env.pg.host,
      port: env.pg.port,
      database: env.pg.database,
      user: env.pg.user,
      password: env.pg.password,
      ssl: env.pg.ssl ? { rejectUnauthorized: false } : false,
      max: env.pg.max,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    pool.on('error', (err) => {
      logger.error('Unexpected PostgreSQL pool error', { error: err });
    });
  }
  return pool;
}

export async function connectSql() {
  const sqlPool = getSqlPool();
  await sqlPool.query('SELECT 1');
  logger.info('PostgreSQL connection established', { database: env.pg.database });
  return sqlPool;
}

export async function query(text, params = []) {
  const sqlPool = getSqlPool();
  return sqlPool.query(text, params);
}

export async function withTransaction(callback) {
  const client = await getSqlPool().connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function checkSqlHealth() {
  try {
    await query('SELECT 1');
    return 'up';
  } catch (err) {
    logger.warn('PostgreSQL health check failed', { error: err.message });
    return 'down';
  }
}

export async function closeSql() {
  if (pool) {
    await pool.end();
    pool = null;
    logger.info('PostgreSQL pool closed');
  }
}
