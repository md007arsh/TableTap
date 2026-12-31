import { prisma } from '../config.js';
import { ApiError } from '../utils/ApiError.js';

export async function getRestaurantById(restaurantId) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: {
      id: true,
      name: true,
      slug: true,
      phone: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          users: true,
        },
      },
    },
  });

  if (!restaurant) {
    throw new ApiError(404, 'Restaurant not found.');
  }

  return {
    id: restaurant.id,
    name: restaurant.name,
    slug: restaurant.slug,
    phone: restaurant.phone || null,
    isActive: restaurant.isActive,
    teamCount: restaurant._count.users,
    createdAt: restaurant.createdAt,
    updatedAt: restaurant.updatedAt,
  };
}
