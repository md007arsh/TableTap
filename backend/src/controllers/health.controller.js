import { prisma } from '../config.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getHealth = asyncHandler(async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'tabletap-api',
    database: 'connected',
    timestamp: new Date().toISOString(),
  });
});
