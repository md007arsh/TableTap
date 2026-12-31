import jwt from 'jsonwebtoken';
import { env } from '../config.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function signAuthToken(payload) {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export function verifyAuthToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: SEVEN_DAYS_MS,
  };
}

export function getClearCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
  };
}
