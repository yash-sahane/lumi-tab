"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSlug = generateSlug;
exports.generateRandomSlug = generateRandomSlug;
exports.isValidSlug = isValidSlug;
exports.sanitizeSlug = sanitizeSlug;
const nanoid_1 = require("nanoid");
// Alphanumeric characters for URL-safe slugs
const nanoid = (0, nanoid_1.customAlphabet)('0123456789abcdefghijklmnopqrstuvwxyz', 8);
/**
 * Generate a unique slug from a string
 */
function generateSlug(name, addSuffix = true) {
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
function generateRandomSlug(length = 8) {
    return nanoid(length);
}
/**
 * Validate slug format
 */
function isValidSlug(slug) {
    // Only lowercase letters, numbers, and hyphens
    // Must start with a letter, 3-50 characters
    const slugRegex = /^[a-z][a-z0-9-]{2,49}$/;
    return slugRegex.test(slug);
}
/**
 * Sanitize a slug (remove invalid characters)
 */
function sanitizeSlug(slug) {
    return slug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
}
//# sourceMappingURL=slug.js.map