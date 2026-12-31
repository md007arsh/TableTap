import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const requiredVars = ['DATABASE_URL', 'JWT_SECRET'];
const missing = requiredVars.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missing.join(', ')}. Check backend/.env against backend/.env.example.`
  );
}

if (process.env.JWT_SECRET.length < 32 && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET must be at least 32 characters long in production.');
}

const toBool = (value, fallback) => {
  if (value === undefined || value === '') return fallback;
  return String(value).toLowerCase() === 'true';
};

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: toInt(process.env.PORT, 5000),
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'tabletap_token',

  // Email delivery: 'console' (prints OTP in backend terminal) or 'resend' (real emails)
  emailProvider: (process.env.EMAIL_PROVIDER || 'console').toLowerCase(),
  emailFrom: process.env.EMAIL_FROM || 'TableTap <onboarding@resend.dev>',
  resendApiKey: process.env.RESEND_API_KEY || '',

  // OTP & anti-spam controls
  otpSecret: process.env.OTP_SECRET || process.env.JWT_SECRET,
  otpExpiryMinutes: toInt(process.env.OTP_EXPIRY_MINUTES, 10),
  otpResendCooldownSeconds: toInt(process.env.OTP_RESEND_COOLDOWN_SECONDS, 60),
  otpMaxAttempts: toInt(process.env.OTP_MAX_ATTEMPTS, 5),
  otpMaxPerHour: toInt(process.env.OTP_MAX_PER_HOUR, 5),
  otpMaxPerDay: toInt(process.env.OTP_MAX_PER_DAY, 10),
  checkEmailMx: toBool(process.env.CHECK_EMAIL_MX, true),
  allowDisposableEmails: toBool(process.env.ALLOW_DISPOSABLE_EMAILS, false),
};

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__tabletapPrisma ||
  new PrismaClient({
    log: env.isProduction ? ['error'] : ['warn', 'error'],
  });

if (!env.isProduction) {
  globalForPrisma.__tabletapPrisma = prisma;
}
