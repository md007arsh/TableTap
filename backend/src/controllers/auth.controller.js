import { env } from '../config.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getAuthCookieOptions,
  getClearCookieOptions,
  signAuthToken,
} from '../utils/token.js';
import {
  loginRestaurantOwner,
  registerRestaurantOwner,
  resendVerificationOtp,
  verifyOwnerEmail,
} from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const result = await registerRestaurantOwner(req.validatedBody, req.ip);

  res.status(201).json({
    success: true,
    message: 'Account created! Please enter the 6-digit verification code sent to your email.',
    data: result,
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await verifyOwnerEmail(req.validatedBody);

  const token = signAuthToken({
    sub: user.id,
    restaurantId: user.restaurant.id,
    role: user.role,
  });

  res.cookie(env.cookieName, token, getAuthCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Email verified successfully! Welcome to TableTap.',
    data: { user },
  });
});

export const resendOtp = asyncHandler(async (req, res) => {
  const result = await resendVerificationOtp(req.validatedBody, req.ip);

  res.status(200).json({
    success: true,
    message: 'If your email is pending verification, a new 6-digit code has been sent.',
    data: result,
  });
});

export const login = asyncHandler(async (req, res) => {
  const user = await loginRestaurantOwner(req.validatedBody);

  const token = signAuthToken({
    sub: user.id,
    restaurantId: user.restaurant.id,
    role: user.role,
  });

  res.cookie(env.cookieName, token, getAuthCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: { user },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(env.cookieName, getClearCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});
