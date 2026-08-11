export const SUPPORTED_LOCALES = ["ko", "ja", "en"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_STORAGE_KEY = "world-now.locale";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export interface LocaleHints {
  userLocale?: unknown;
  ipLocale?: unknown;
  browserLocales?: readonly string[] | string | null;
}

export function normalizeLocale(value: unknown): Locale | undefined {
  if (typeof value !== "string") return undefined;
  const language = value.trim().toLowerCase().split(/[-_]/, 1)[0];
  return SUPPORTED_LOCALES.find((locale) => locale === language);
}

function browserLocale(value: LocaleHints["browserLocales"]): Locale | undefined {
  const values = Array.isArray(value) ? value : typeof value === "string" ? [value] : [];
  for (const candidate of values) {
    const locale = normalizeLocale(candidate);
    if (locale) return locale;
  }
  return undefined;
}

/** Resolves locale without accepting or retaining a raw IP address. */
export function resolveLocale(hints: LocaleHints = {}): Locale {
  return (
    normalizeLocale(hints.userLocale) ??
    normalizeLocale(hints.ipLocale) ??
    browserLocale(hints.browserLocales) ??
    "en"
  );
}

/** Storage failures (privacy mode, quota, SSR) must never block the page. */
export function loadPersistedLocale(storage?: StorageLike | null): Locale | undefined {
  if (!storage) return undefined;
  try {
    return normalizeLocale(storage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return undefined;
  }
}

export function persistLocale(storage: StorageLike | null | undefined, locale: unknown): boolean {
  const normalized = normalizeLocale(locale);
  if (!storage || !normalized) return false;
  try {
    storage.setItem(LOCALE_STORAGE_KEY, normalized);
    return true;
  } catch {
    return false;
  }
}

export function resolveLocaleWithStorage(
  storage: StorageLike | null | undefined,
  hints: Omit<LocaleHints, "userLocale"> = {},
): Locale {
  return resolveLocale({ ...hints, userLocale: loadPersistedLocale(storage) });
}
