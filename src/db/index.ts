import { drizzle, MySql2Database } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';

const globalForDb = globalThis as unknown as {
  mysqlPool?: mysql.Pool;
  drizzleDb?: MySql2Database;
};

function initDb(): { pool: mysql.Pool; db: MySql2Database } {
  if (globalForDb.mysqlPool && globalForDb.drizzleDb) {
    return { pool: globalForDb.mysqlPool, db: globalForDb.drizzleDb };
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not defined in environment variables');
  }

  const pool = mysql.createPool({
    uri: databaseUrl,
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 3,
    idleTimeout: 20_000,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,
    connectTimeout: 10_000,
  });

  const db = drizzle(pool);

  if (process.env.NODE_ENV !== 'production') {
    globalForDb.mysqlPool = pool;
    globalForDb.drizzleDb = db;
  }

  return { pool, db };
}

export const db = new Proxy({} as MySql2Database, {
  get(_target, prop) {
    const { db: activeDb } = initDb();
    const value = activeDb[prop as keyof MySql2Database];
    return typeof value === 'function' ? value.bind(activeDb) : value;
  },
});

export const pool = new Proxy({} as mysql.Pool, {
  get(_target, prop) {
    const { pool: activePool } = initDb();
    const value = activePool[prop as keyof mysql.Pool];
    return typeof value === 'function' ? value.bind(activePool) : value;
  },
});
