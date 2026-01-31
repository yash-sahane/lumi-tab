import { customAlphabet } from 'nanoid';

// Alphanumeric characters for URL-safe slugs
const nanoid = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyz', 8);

/**
 * Generate a unique slug from a string
 */
export function generateSlug(name: string, addSuffix: boolean = true): string {
  // Convert to lowercase, replace spaces and special chars with hyphens
  let slug = name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces, underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens

  // Add random suffix for uniqueness
  if (addSuffix) {
    slug = `${slug}-${nanoid()}`;
  }

  return slug;
}

/**
 * Generate a random slug (no base string)
 */
export function generateRandomSlug(length: number = 8): string {
  return nanoid(length);
}

/**
 * Validate slug format
 */
export function isValidSlug(slug: string): boolean {
  // Only lowercase letters, numbers, and hyphens
  // Must start with a letter, 3-50 characters
  const slugRegex = /^[a-z][a-z0-9-]{2,49}$/;
  return slugRegex.test(slug);
}

/**
 * Sanitize a slug (remove invalid characters)
 */
export function sanitizeSlug(slug: string): string {
  return slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
