import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let cachedTransporter = null;

function isSmtpConfigured() {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

function getTransporter() {
  if (!isSmtpConfigured()) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return cachedTransporter;
}

/**
 * Send an email through SMTP. Never logs verification/reset tokens.
 */
async function sendMail({ to, subject, html, text }) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn(`[email] SMTP not configured. Email "${subject}" was not sent.`);
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  try {
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      text,
      html,
    });
    return { sent: true };
  } catch (error) {
    console.error(`[email] Failed to send "${subject}":`, error.message);
    return { sent: false, reason: 'SMTP_SEND_FAILED' };
  }
}

export async function sendVerificationEmail({ to, name, rawToken }) {
  const verifyUrl = `${env.CLIENT_URL}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const subject = 'Verify your BlogSphere email address';
  const text = `Hi ${name},\n\nPlease verify your BlogSphere account by visiting the link below (valid for 24 hours):\n${verifyUrl}\n\nIf you did not create an account, you can safely ignore this email.`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #111827;">
      <h2 style="color: #6d28d9; margin-bottom: 12px;">Verify your email address</h2>
      <p>Hi ${name},</p>
      <p>Welcome to <strong>BlogSphere</strong>! Confirm your email address to activate your account.</p>
      <p style="margin: 24px 0;">
        <a href="${verifyUrl}" style="display:inline-block;padding:12px 24px;border-radius:10px;background:linear-gradient(135deg,#6d28d9,#4f46e5);color:#ffffff;text-decoration:none;font-weight:600;">
          Verify Email
        </a>
      </p>
      <p style="font-size:13px;color:#6b7280;">This link expires in 24 hours and can only be used once.</p>
      <p style="font-size:13px;color:#6b7280;">If you didn't create a BlogSphere account, you can safely ignore this message.</p>
    </div>
  `;

  return sendMail({ to, subject, text, html });
}

export async function sendPasswordResetEmail({ to, name, rawToken }) {
  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${encodeURIComponent(rawToken)}`;
  const subject = 'Reset your BlogSphere password';
  const text = `Hi ${name},\n\nYou requested a password reset. Visit the link below (valid for 1 hour):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #111827;">
      <h2 style="color: #6d28d9; margin-bottom: 12px;">Reset your password</h2>
      <p>Hi ${name},</p>
      <p>We received a request to reset your <strong>BlogSphere</strong> password. Click the button below to choose a new password.</p>
      <p style="margin: 24px 0;">
        <a href="${resetUrl}" style="display:inline-block;padding:12px 24px;border-radius:10px;background:linear-gradient(135deg,#6d28d9,#4f46e5);color:#ffffff;text-decoration:none;font-weight:600;">
          Reset Password
        </a>
      </p>
      <p style="font-size:13px;color:#6b7280;">This link expires in 1 hour and can only be used once. All existing sessions will be signed out after resetting your password.</p>
      <p style="font-size:13px;color:#6b7280;">If you didn't request a password reset, you can safely ignore this message.</p>
    </div>
  `;

  return sendMail({ to, subject, text, html });
}
