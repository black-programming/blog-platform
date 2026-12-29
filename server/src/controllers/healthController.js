import { checkDatabaseHealth } from '../config/database.js';

export async function getHealthStatus(_req, res, next) {
  try {
    const dbHealth = await checkDatabaseHealth();
    const statusCode = dbHealth.connected ? 200 : 503;

    res.status(statusCode).json({
      success: dbHealth.connected,
      message: 'BlogSphere API is running',
      database: dbHealth.status,
      timestamp: new Date().toISOString(),
      ...(dbHealth.reason ? { details: dbHealth.reason } : {}),
    });
  } catch (error) {
    next(error);
  }
}
