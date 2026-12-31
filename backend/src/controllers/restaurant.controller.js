import { asyncHandler } from '../utils/asyncHandler.js';
import { getRestaurantById } from '../services/restaurant.service.js';

export const getMyRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await getRestaurantById(req.restaurant.id);

  res.status(200).json({
    success: true,
    data: { restaurant },
  });
});
