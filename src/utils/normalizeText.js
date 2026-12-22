/**
 * Normalizes a service area or address area string per PD-03:
 * trims whitespace and collapses internal spaces.
 */
export function normalizeAreaText(value) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ");
}

/**
 * Case-insensitive area comparison per PD-03.
 */
export function matchesArea(areaA, areaB) {
  return (
    normalizeAreaText(areaA).toLowerCase() ===
    normalizeAreaText(areaB).toLowerCase()
  );
}

