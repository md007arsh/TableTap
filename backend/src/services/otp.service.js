import crypto from 'node:crypto';
import { env, prisma } from '../config.js';
import { ApiError } from '../utils/ApiError.js';
import { sendVerificationOtpEmail } from './email.service.js';

function hashOtp(email, otp) {
  return crypto
    .createHmac('sha256', env.otpSecret)
    .update(`${email}:${otp}`)
    .digest('hex');
}

function safeHashEqual(a, b) {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function generateSixDigitOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

/**
 * Enforces anti-spam resend cooldown, hourly cap, and daily cap per email address.
 */
async function enforceOtpSendLimits(email) {
  const now = Date.now();
  const oneHourAgo = new Date(now - 60 * 60 * 1000);
  const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000);

  const [latestOtp, hourlyCount, dailyCount] = await Promise.all([
    prisma.emailOtp.findFirst({
      where: { email, purpose: 'VERIFY_EMAIL' },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    }),
    prisma.emailOtp.count({
      where: { email, purpose: 'VERIFY_EMAIL', createdAt: { gte: oneHourAgo } },
    }),
    prisma.emailOtp.count({
      where: { email, purpose: 'VERIFY_EMAIL', createdAt: { gte: oneDayAgo } },
    }),
  ]);

  if (latestOtp) {
    const elapsedSeconds = Math.floor((now - latestOtp.createdAt.getTime()) / 1000);
    if (elapsedSeconds < env.otpResendCooldownSeconds) {
      const retryAfterSeconds = env.otpResendCooldownSeconds - elapsedSeconds;
      throw new ApiError(
        429,
        `Please wait ${retryAfterSeconds} seconds before requesting another code.`,
        null,
        'OTP_COOLDOWN',
        { retryAfterSeconds }
      );
    }
  }

  if (hourlyCount >= env.otpMaxPerHour) {
    throw new ApiError(
      429,
      'Too many verification codes sent to this email in the past hour. Please try again later.',
      null,
      'OTP_HOURLY_LIMIT'
    );
  }

  if (dailyCount >= env.otpMaxPerDay) {
    throw new ApiError(
      429,
      'Daily verification code limit reached for this email address. Please try again tomorrow.',
      null,
      'OTP_DAILY_LIMIT'
    );
  }
}

export async function issueEmailVerificationOtp({ user, requestIp }) {
  const email = user.email.trim().toLowerCase();

  await enforceOtpSendLimits(email);

  const otp = generateSixDigitOtp();
  const codeHash = hashOtp(email, otp);
  const expiresAt = new Date(Date.now() + env.otpExpiryMinutes * 60 * 1000);

  await prisma.$transaction([
    // Invalidate any previously active unconsumed codes for this email
    prisma.emailOtp.updateMany({
      where: {
        email,
        purpose: 'VERIFY_EMAIL',
        consumedAt: null,
      },
      data: {
        consumedAt: new Date(),
      },
    }),
    prisma.emailOtp.create({
      data: {
        email,
        userId: user.id,
        purpose: 'VERIFY_EMAIL',
        codeHash,
        maxAttempts: env.otpMaxAttempts,
        expiresAt,
        requestIp: requestIp || null,
      },
    }),
  ]);

  const delivery = await sendVerificationOtpEmail({
    to: email,
    ownerName: user.fullName,
    restaurantName: user.restaurant?.name,
    otp,
    expiryMinutes: env.otpExpiryMinutes,
  });

  return {
    cooldownSeconds: env.otpResendCooldownSeconds,
    expiresInMinutes: env.otpExpiryMinutes,
    provider: delivery.provider,
  };
}

export async function verifyEmailOtp({ email, otp }) {
  const normalizedEmail = email.trim().toLowerCase();

  const record = await prisma.emailOtp.findFirst({
    where: {
      email: normalizedEmail,
      purpose: 'VERIFY_EMAIL',
      consumedAt: null,
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!record) {
    throw new ApiError(
      400,
      'No active verification code found. Please request a new code.',
      { otp: 'Request a new verification code.' },
      'OTP_NOT_FOUND'
    );
  }

  if (record.expiresAt.getTime() < Date.now()) {
    await prisma.emailOtp.update({
      where: { id: record.id },
      data: { consumedAt: new Date() },
    });
    throw new ApiError(
      400,
      'This verification code has expired. Please request a new code.',
      { otp: 'Code expired.' },
      'OTP_EXPIRED'
    );
  }

  if (record.attempts >= record.maxAttempts) {
    await prisma.emailOtp.update({
      where: { id: record.id },
      data: { consumedAt: new Date() },
    });
    throw new ApiError(
      429,
      'Too many incorrect attempts. This code has been invalidated—please request a new one.',
      { otp: 'Too many wrong attempts.' },
      'OTP_LOCKED'
    );
  }

  const candidateHash = hashOtp(normalizedEmail, otp.trim());
  const isValid = safeHashEqual(candidateHash, record.codeHash);

  if (!isValid) {
    const updated = await prisma.emailOtp.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
      select: { attempts: true, maxAttempts: true },
    });

    const remaining = Math.max(0, updated.maxAttempts - updated.attempts);
    if (remaining === 0) {
      await prisma.emailOtp.update({
        where: { id: record.id },
        data: { consumedAt: new Date() },
      });
      throw new ApiError(
        429,
        'Too many incorrect attempts. This code has been locked—please request a new code.',
        { otp: 'Too many wrong attempts.' },
        'OTP_LOCKED'
      );
    }

    throw new ApiError(
      400,
      `Invalid verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
      { otp: `Incorrect code (${remaining} left).` },
      'OTP_INVALID',
      { remainingAttempts: remaining }
    );
  }

  return record;
}
