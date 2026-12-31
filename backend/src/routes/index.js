import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import restaurantRoutes from './restaurant.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/restaurant', restaurantRoutes);

// Future feature modules mount cleanly here:
// router.use('/menus', menuRoutes);
// router.use('/tables', tableRoutes);
// router.use('/orders', orderRoutes);
// router.use('/reports', reportRoutes);

export default router;
