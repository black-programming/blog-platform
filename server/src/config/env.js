import dotenv from 'dotenv';

dotenv.config();

const parsePort = (value, fallback = 5000) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const parseBool = (value, fallback = false) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.toLowerCase() === 'true';
  return fallback;
};

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parsePort(process.env.PORT, 5000),
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  DATABASE_URL: process.env.DATABASE_URL || '',
  DIRECT_URL: process.env.DIRECT_URL || '',

  // JWT Configuration (Access: 15m, Refresh: 7d)
  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || '',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  // Use 'none' when frontend & backend are on different domains (e.g., Vercel + Render) over HTTPS
  COOKIE_SAME_SITE: process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === 'production' ? 'strict' : 'lax'),
  REFRESH_COOKIE_NAME: 'blogsphere_refresh_token',
  REFRESH_COOKIE_MAX_AGE_MS: 7 * 24 * 60 * 60 * 1000, // 7 days

  // Token TTLs
  EMAIL_VERIFY_TTL_MS: 24 * 60 * 60 * 1000, // 24 hours
  PASSWORD_RESET_TTL_MS: 60 * 60 * 1000, // 1 hour

  // SMTP / Nodemailer
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: parsePort(process.env.SMTP_PORT, 587),
  SMTP_SECURE: parseBool(process.env.SMTP_SECURE, false),
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  EMAIL_FROM: process.env.EMAIL_FROM || 'BlogSphere <noreply@blogsphere.example.com>',

  // Cloudinary (avatar & media storage)
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',

  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: (process.env.NODE_ENV || 'development') === 'development',
};

export function validateEnv() {
  const warnings = [];
  if (!env.DATABASE_URL) {
    warnings.push('DATABASE_URL is not set. Database connectivity will report disconnected.');
  }
  if (!env.JWT_SECRET) {
    if (env.isProduction) {
      throw new Error('JWT_SECRET must be defined in production environments.');
    }
    warnings.push('JWT_SECRET is not set. Authentication endpoints will fail until configured.');
  }
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    warnings.push('SMTP credentials are not fully configured. Outgoing emails will be skipped with a notice.');
  }
  if (warnings.length > 0 && !env.isProduction) {
    warnings.forEach((msg) => console.warn(`[env] WARNING: ${msg}`));
  }
}
