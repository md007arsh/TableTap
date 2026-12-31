import bcrypt from 'bcryptjs';
import { env, prisma } from '../config.js';
import { ApiError } from '../utils/ApiError.js';
import { generateRestaurantSlug } from '../utils/slug.js';
import { assertDeliverableEmail } from '../utils/emailGuard.js';
import { issueEmailVerificationOtp, verifyEmailOtp } from './otp.service.js';

const BCRYPT_SALT_ROUNDS = 12;

function sanitizeUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone || null,
    role: user.role,
    emailVerified: user.emailVerified,
    emailVerifiedAt: user.emailVerifiedAt,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    restaurant: {
      id: user.restaurant.id,
      name: user.restaurant.name,
      slug: user.restaurant.slug,
      phone: user.restaurant.phone || null,
      isActive: user.restaurant.isActive,
      createdAt: user.restaurant.createdAt,
    },
  };
}

function assertHoneypotEmpty(website) {
  if (website && String(website).trim().length > 0) {
    throw new ApiError(400, 'Spam submission blocked.', null, 'SPAM_DETECTED');
  }
}

export async function registerRestaurantOwner(
  { restaurantName, ownerName, email, phone, password, website },
  requestIp
) {
  assertHoneypotEmpty(website);

  const normalizedEmail = await assertDeliverableEmail(email);

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: { restaurant: true },
  });

  if (existingUser) {
    if (!existingUser.emailVerified) {
      throw new ApiError(
        409,
        'This email is already registered but not yet verified. Please enter your verification code or request a new one.',
        { email: 'Email pending verification.' },
        'EMAIL_NOT_VERIFIED',
        { email: normalizedEmail }
      );
    }

    throw new ApiError(
      409,
      'An account with this email address already exists.',
      { email: 'This email is already registered.' },
      'EMAIL_ALREADY_EXISTS'
    );
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
  const slug = generateRestaurantSlug(restaurantName);

  const user = await prisma.$transaction(async (tx) => {
    const restaurant = await tx.restaurant.create({
      data: {
        name: restaurantName.trim(),
        slug,
        phone: phone || null,
      },
    });

    return tx.user.create({
      data: {
        fullName: ownerName.trim(),
        email: normalizedEmail,
        phone: phone || null,
        passwordHash,
        role: 'OWNER',
        emailVerified: false,
        restaurantId: restaurant.id,
      },
      include: { restaurant: true },
    });
  });

  const otpInfo = await issueEmailVerificationOtp({ user, requestIp });

  return {
    requiresVerification: true,
    email: user.email,
    cooldownSeconds: otpInfo.cooldownSeconds,
    expiresInMinutes: otpInfo.expiresInMinutes,
    devModeHint: otpInfo.provider === 'console' && !env.isProduction,
  };
}

export async function verifyOwnerEmail({ email, otp }) {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: { restaurant: true },
  });

  if (!user) {
    throw new ApiError(
      400,
      'No pending verification found for this email address.',
      { email: 'Account not found.' },
      'ACCOUNT_NOT_FOUND'
    );
  }

  if (user.emailVerified) {
    throw new ApiError(
      409,
      'This email address is already verified. Please log in.',
      null,
      'ALREADY_VERIFIED'
    );
  }

  const otpRecord = await verifyEmailOtp({ email: normalizedEmail, otp });
  const now = new Date();

  const verifiedUser = await prisma.$transaction(async (tx) => {
    await tx.emailOtp.update({
      where: { id: otpRecord.id },
      data: { consumedAt: now },
    });

    return tx.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        emailVerifiedAt: now,
        lastLoginAt: now,
      },
      include: { restaurant: true },
    });
  });

  return sanitizeUser(verifiedUser);
}

export async function resendVerificationOtp({ email, website }, requestIp) {
  assertHoneypotEmpty(website);

  const normalizedEmail = await assertDeliverableEmail(email);

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: { restaurant: true },
  });

  // Avoid revealing whether an email exists or is already verified
  if (!user || user.emailVerified) {
    return {
      sent: true,
      cooldownSeconds: env.otpResendCooldownSeconds,
      expiresInMinutes: env.otpExpiryMinutes,
      devModeHint: env.emailProvider === 'console' && !env.isProduction,
    };
  }

  const otpInfo = await issueEmailVerificationOtp({ user, requestIp });

  return {
    sent: true,
    cooldownSeconds: otpInfo.cooldownSeconds,
    expiresInMinutes: otpInfo.expiresInMinutes,
    devModeHint: otpInfo.provider === 'console' && !env.isProduction,
  };
}

export async function loginRestaurantOwner({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: { restaurant: true },
  });

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.restaurant?.isActive) {
    throw new ApiError(403, 'This restaurant account is currently inactive.');
  }

  if (!user.emailVerified) {
    throw new ApiError(
      403,
      'Please verify your email address before logging in.',
      null,
      'EMAIL_NOT_VERIFIED',
      { email: user.email }
    );
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
    include: { restaurant: true },
  });

  return sanitizeUser(updatedUser);
}
