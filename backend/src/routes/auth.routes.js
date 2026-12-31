import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  getCurrentUser,
  login,
  logout,
  register,
  resendOtp,
  verifyEmail,
} from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  loginSchema,
  registerSchema,
  resendOtpSchema,
  verifyEmailSchema,
} from '../utils/validators.js';

const router = Router();

const createLimiter = (max, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      code: 'RATE_LIMITED',
      message,
    },
  });

const registerLimiter = createLimiter(
  15,
  'Too many registration attempts from this connection. Please wait 15 minutes and try again.'
);
const otpSendLimiter = createLimiter(
  12,
  'Too many verification code requests from this connection. Please wait before trying again.'
);
const otpVerifyLimiter = createLimiter(
  25,
  'Too many verification attempts. Please wait a few minutes and try again.'
);
const loginLimiter = createLimiter(
  25,
  'Too many login attempts. Please wait a few minutes and try again.'
);

router.post('/register', registerLimiter, validateBody(registerSchema), register);
router.post('/verify-email', otpVerifyLimiter, validateBody(verifyEmailSchema), verifyEmail);
router.post('/resend-otp', otpSendLimiter, validateBody(resendOtpSchema), resendOtp);
router.post('/login', loginLimiter, validateBody(loginSchema), login);
router.post('/logout', logout);
router.get('/me', requireAuth, getCurrentUser);

export default router;
