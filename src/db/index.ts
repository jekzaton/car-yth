import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not defined in environment variables');
}

const globalForDb = globalThis as unknown as {
  mysqlPool?: mysql.Pool;
};

const pool =
  globalForDb.mysqlPool ??
  mysql.createPool({
    uri: databaseUrl,

    waitForConnections: true,
    connectionLimit: 10,
    // เก็บ Connection ว่างไว้ไม่เกิน 3 ตัว และปิดทิ้งภายใน 20 วินาที
    // เพื่อป้องกันการใช้ Connection เก่าที่ถูก MySQL Server หรือ Firewall ตัดไปแล้ว (ECONNRESET)
    maxIdle: 3,
    idleTimeout: 20_000,
    queueLimit: 0,

    // ส่ง TCP Keep-Alive ทุก 10 วินาที ป้องกันเครือข่ายตัดการเชื่อมต่อระหว่างทาง
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,

    connectTimeout: 10_000,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.mysqlPool = pool;
}

export const db = drizzle(pool);

export { pool };
