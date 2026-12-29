import { Server } from 'socket.io';
import { env } from './env.js';
import { verifyAccessToken } from '../utils/tokens.js';

let ioInstance = null;

export function initSocket(httpServer) {
  const allowedOrigins = env.CLIENT_URL.split(',')
    .map((o) =>
      o
        .trim()
        .replace(/^["']|["']$/g, '')
        .replace(/\s+/g, '')
        .replace(/\/+$/, '')
    )
    .filter(Boolean);

  ioInstance = new Server(httpServer, {
    cors: {
      origin(origin, callback) {
        const normalizedOrigin = origin ? origin.replace(/\/+$/, '') : origin;
        if (!normalizedOrigin || allowedOrigins.includes(normalizedOrigin)) {
          return callback(null, true);
        }
        if (env.isDevelopment && /^http:\/\/(localhost|127\.0\.0\.1):5173$/.test(normalizedOrigin)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    },
  });

  // Authenticate every socket handshake via JWT
  ioInstance.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization?.startsWith('Bearer ')
          ? socket.handshake.headers.authorization.slice(7).trim()
          : null);

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const payload = verifyAccessToken(token);
      socket.userId = payload.sub;
      return next();
    } catch {
      return next(new Error('Invalid or expired token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    // Strictly isolate user to their own private room
    const userRoom = `user:${socket.userId}`;
    socket.join(userRoom);
  });

  return ioInstance;
}

export function emitNotificationToUser(userId, eventName, payload) {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId}`).emit(eventName, payload);
}
