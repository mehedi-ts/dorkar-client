/**
 * Native JavaScript validation helpers (no Zod).
 * Used alongside React Hook Form for client-side validation.
 */

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export function isValidEmail(email) {
  return typeof email === "string" && EMAIL_REGEX.test(email.trim());
}

export function isValidPassword(password) {
  return typeof password === "string" && password.length >= 8;
}

export function isValidObjectId(id) {
  return typeof id === "string" && OBJECT_ID_REGEX.test(id);
}

export function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

