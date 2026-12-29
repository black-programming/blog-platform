import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

const globalForPrisma = globalThis;

/**
 * Centralized Prisma Client singleton.
 * Reused across the entire backend to avoid exhausting PostgreSQL connection pools.
 */
export const prisma =
  globalForPrisma.__blogSpherePrisma ||
  new PrismaClient({
    log: env.isDevelopment ? ['warn', 'error'] : ['error'],
  });

if (!env.isProduction) {
  globalForPrisma.__blogSpherePrisma = prisma;
}

export async function connectDatabase() {
  if (!env.DATABASE_URL) {
    console.warn('[db] Skipping initial connection — DATABASE_URL is not configured yet.');
    return false;
  }

  try {
    await prisma.$connect();
    console.log('[db] PostgreSQL connected via Prisma ORM.');
    return true;
  } catch (error) {
    console.error('[db] Failed to connect to PostgreSQL:', error.message);
    return false;
  }
}

export async function checkDatabaseHealth() {
  if (!env.DATABASE_URL) {
    return { connected: false, status: 'disconnected', reason: 'DATABASE_URL not configured' };
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return { connected: true, status: 'connected' };
  } catch (error) {
    return {
      connected: false,
      status: 'disconnected',
      reason: env.isProduction ? 'Database unreachable' : error.message,
    };
  }
}

export async function disconnectDatabase() {
  try {
    await prisma.$disconnect();
    console.log('[db] Prisma client disconnected cleanly.');
  } catch (error) {
    console.error('[db] Error during Prisma disconnect:', error.message);
  }
}
