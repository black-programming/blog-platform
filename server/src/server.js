import http from 'http';
import app from './app.js';
import { env, validateEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { initSocket } from './config/socket.js';

let server;

async function startServer() {
  validateEnv();

  await connectDatabase();

  server = http.createServer(app);
  initSocket(server);

  server.listen(env.PORT, () => {
    console.log(
      `[server] BlogSphere API running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}`
    );
    console.log(`[server] Health check: http://localhost:${env.PORT}/api/v1/health`);
  });

  server.on('error', (error) => {
    console.error('[server] Startup error:', error.message);
    process.exit(1);
  });
}

async function gracefulShutdown(signal) {
  console.log(`\n[server] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  } else {
    await disconnectDatabase();
    process.exit(0);
  }
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  console.error('[server] Unhandled promise rejection:', reason instanceof Error ? reason.message : reason);
});
process.on('uncaughtException', async (error) => {
  console.error('[server] Uncaught exception:', error.message);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});

startServer().catch((error) => {
  console.error('[server] Fatal startup error:', error.message);
  process.exit(1);
});
