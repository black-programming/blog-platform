import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { requestIdMiddleware } from './middleware/requestIdMiddleware.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFoundMiddleware } from './middleware/notFoundMiddleware.js';
import { errorMiddleware } from './middleware/errorMiddleware.js';

const app = express();

app.disable('x-powered-by');
if (env.isProduction) {
  app.set('trust proxy', 1);
}

// Correlation request ID for tracing logs & errors
app.use(requestIdMiddleware);

// Hardened security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

// CORS restricted to configured frontend origin(s)
// Sanitize whitespace, accidental newlines, quotes, and trailing slashes from env var
const allowedOrigins = env.CLIENT_URL.split(',')
  .map((origin) =>
    origin
      .trim()
      .replace(/^["']|["']$/g, '')
      .replace(/\s+/g, '')
      .replace(/\/+$/, '')
  )
  .filter(Boolean);
app.use(
  cors({
    origin(origin, callback) {
      const normalizedOrigin = origin ? origin.replace(/\/+$/, '') : origin;
      // Allow requests with no origin (e.g., curl, Postman, server-to-server)
      if (!normalizedOrigin || allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      // Also allow 127.0.0.1 equivalent in local development
      if (env.isDevelopment && /^http:\/\/(localhost|127\.0\.0\.1):5173$/.test(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Rate limiting for API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 200,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again shortly.',
    error: { code: 'RATE_LIMIT_EXCEEDED' },
  },
});

app.use('/api', apiLimiter);

// Request parsing & size limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// HTTP request logging
app.use(requestLogger);

// Root metadata route
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'BlogSphere REST API (v1)',
    health: '/api/v1/health',
  });
});

// Prevent caching of sensitive / user-specific API responses
const PRIVATE_CACHE_PREFIXES = ['/auth', '/dashboard', '/admin', '/notifications', '/media'];
app.use('/api/v1', (req, res, next) => {
  if (PRIVATE_CACHE_PREFIXES.some((prefix) => req.path.startsWith(prefix))) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
  next();
});

// Versioned API routes
app.use('/api/v1', apiRoutes);

// 404 & global error handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
