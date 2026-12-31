import { Router } from 'express';
import { getMyRestaurant } from '../controllers/restaurant.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);
router.get('/me', getMyRestaurant);

export default router;
