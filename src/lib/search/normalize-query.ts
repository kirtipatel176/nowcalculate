/**
 * Normalizes a search query or indexed term for consistent matching:
 * - lowercases and trims whitespace
 * - normalizes unit separators (e.g., "kg-to-lbs", "kg->lbs", "kg / lbs")
 * - collapses repeated whitespace
 */
export function normalizeQuery(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/->/g, " to ")
    .replace(/(?<=[a-z0-9])[-_]+(?=[a-z0-9])/g, " ")
    .replace(/\s+/g, " ");
}

export function tokenizeQuery(value: string): string[] {
  const normalized = normalizeQuery(value);
  if (!normalized) {
    return [];
  }
  return normalized.split(" ").filter(Boolean);
}
