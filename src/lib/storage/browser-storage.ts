export const STORAGE_KEYS = {
  favorites: "500tools:favorites:v1",
  recent: "500tools:recent:v1",
  preferences: "500tools:preferences:v1",
} as const;

export const LEGACY_STORAGE_KEYS = {
  favorites: "nowcalculate:favorites:v1",
  recent: "nowcalculate:recent:v1",
  preferences: "nowcalculate:preferences:v1",
} as const;

const MAX_RECENT_ITEMS = 12;
const MAX_FAVORITE_ITEMS = 100;

export interface UserPreferences {
  language: string;
  measurementSystem?: "metric" | "imperial";
  advertising?: boolean;
}

// Storage is read by the site shell on every route. Validate these three
// fields locally without loading the full registry validator in the browser.
function parsePreferences(value: unknown): UserPreferences | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const language = "language" in value ? value.language : "en";
  if (typeof language !== "string" || language.length < 2 || language.length > 10) return null;
  const result: UserPreferences = { language };
  if ("measurementSystem" in value && value.measurementSystem !== undefined) {
    if (value.measurementSystem !== "metric" && value.measurementSystem !== "imperial") return null;
    result.measurementSystem = value.measurementSystem;
  }
  if (
    Object.hasOwn(value, "advertising") &&
    "advertising" in value &&
    value.advertising !== undefined
  ) {
    if (typeof value.advertising !== "boolean") return null;
    result.advertising = value.advertising;
  }
  return result;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  language: "en",
};

function getSafeStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readJsonArray(key: string, legacyKey?: string): string[] {
  const storage = getSafeStorage();
  if (!storage) {
    return [];
  }
  try {
    let raw = storage.getItem(key);
    if (!raw && legacyKey) {
      raw = storage.getItem(legacyKey);
      if (raw) {
        storage.setItem(key, raw);
      }
    }
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) &&
      parsed.every((id: unknown) => typeof id === "string" && id.length > 0 && id.length <= 100)
      ? parsed
      : [];
  } catch {
    return [];
  }
}

function writeJsonValue(key: string, value: unknown): boolean {
  const storage = getSafeStorage();
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getFavoriteCalculatorIds(): string[] {
  return readJsonArray(STORAGE_KEYS.favorites, LEGACY_STORAGE_KEYS.favorites);
}

export function toggleFavoriteCalculatorId(id: string): string[] {
  const current = getFavoriteCalculatorIds();
  const exists = current.includes(id);
  const next = exists
    ? current.filter((item) => item !== id)
    : [id, ...current].slice(0, MAX_FAVORITE_ITEMS);
  writeJsonValue(STORAGE_KEYS.favorites, next);
  return next;
}

export function getRecentCalculatorIds(): string[] {
  return readJsonArray(STORAGE_KEYS.recent, LEGACY_STORAGE_KEYS.recent);
}

export function recordRecentCalculatorId(id: string): string[] {
  const current = getRecentCalculatorIds().filter((item) => item !== id);
  const next = [id, ...current].slice(0, MAX_RECENT_ITEMS);
  writeJsonValue(STORAGE_KEYS.recent, next);
  return next;
}

export function clearRecentCalculatorIds(): void {
  const storage = getSafeStorage();
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(STORAGE_KEYS.recent);
    storage.removeItem(LEGACY_STORAGE_KEYS.recent);
  } catch {
    // Ignore storage removal failures in restricted browsing modes
  }
}

export function getUserPreferences(): UserPreferences {
  const storage = getSafeStorage();
  if (!storage) {
    return DEFAULT_PREFERENCES;
  }
  try {
    let raw = storage.getItem(STORAGE_KEYS.preferences);
    if (!raw) {
      raw = storage.getItem(LEGACY_STORAGE_KEYS.preferences);
      if (raw) {
        storage.setItem(STORAGE_KEYS.preferences, raw);
      }
    }
    if (!raw) {
      return DEFAULT_PREFERENCES;
    }
    const parsed: unknown = JSON.parse(raw);
    return parsePreferences(parsed) ?? DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function updateUserPreferences(partial: Partial<UserPreferences>): UserPreferences {
  const current = getUserPreferences();
  const next = parsePreferences({ ...current, ...partial }) ?? current;
  writeJsonValue(STORAGE_KEYS.preferences, next);
  return next;
}
