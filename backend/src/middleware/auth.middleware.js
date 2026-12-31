import { env, prisma } from '../config.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAuthToken } from '../utils/token.js';

export async function requireAuth(req, _res, next) {
  try {
    const token = req.cookies?.[env.cookieName];

    if (!token) {
      return next(new ApiError(401, 'Authentication required. Please log in.'));
    }

    let decoded;
    try {
      decoded = verifyAuthToken(token);
    } catch {
      return next(new ApiError(401, 'Your session has expired or is invalid. Please log in again.'));
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        emailVerified: true,
        emailVerifiedAt: true,
        lastLoginAt: true,
        createdAt: true,
        restaurantId: true,
        restaurant: {
          select: {
            id: true,
            name: true,
            slug: true,
            phone: true,
            isActive: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user || !user.restaurant || !user.restaurant.isActive) {
      return next(new ApiError(401, 'Account not found or inactive. Please log in again.'));
    }

    if (!user.emailVerified) {
      return next(
        new ApiError(
          403,
          'Please verify your email address before accessing your dashboard.',
          null,
          'EMAIL_NOT_VERIFIED',
          { email: user.email }
        )
      );
    }

    req.user = user;
    req.restaurant = user.restaurant;
    return next();
  } catch (err) {
    return next(err);
  }
}
