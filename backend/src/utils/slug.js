import crypto from 'crypto';

/**
 * Generates a URL-friendly slug with a short random suffix to avoid collisions
 * when multiple restaurants register with similar names.
 */
export function generateRestaurantSlug(name) {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);

  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base || 'restaurant'}-${suffix}`;
}
