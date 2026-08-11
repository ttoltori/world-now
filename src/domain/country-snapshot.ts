export const SUPPORTED_LOCALES = ["ko", "ja", "en"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const COUNTRY_CATALOG = [
  { code: "KR", region: "Asia", timeZone: "Asia/Seoul", representativeCity: "Seoul" },
  { code: "JP", region: "Asia", timeZone: "Asia/Tokyo", representativeCity: "Tokyo" },
  { code: "US", region: "North America", timeZone: "America/New_York", representativeCity: "New York" },
  { code: "GB", region: "Europe", timeZone: "Europe/London", representativeCity: "London" },
  { code: "DE", region: "Europe", timeZone: "Europe/Berlin", representativeCity: "Berlin" },
  { code: "BR", region: "South America", timeZone: "America/Sao_Paulo", representativeCity: "São Paulo" },
  { code: "IN", region: "Asia", timeZone: "Asia/Kolkata", representativeCity: "New Delhi" },
  { code: "AU", region: "Oceania", timeZone: "Australia/Sydney", representativeCity: "Sydney" },
] as const;

export type CountryCode = (typeof COUNTRY_CATALOG)[number]["code"];
export type TemperatureUnit = "C" | "F";

export interface LocalizedText {
  ko: string;
  ja: string;
  en: string;
}

export interface SourceAttribution {
  name: string;
  url: string;
  region: string;
  aggregation: string;
}

export interface TrendKeyword {
  original: string;
  translations: LocalizedText;
  summary: LocalizedText;
  observedAt: string;
  source: SourceAttribution;
  primary: boolean;
}

export interface WeatherReading {
  location: string;
  condition: LocalizedText;
  temperature: number;
  unit: TemperatureUnit;
  observedAt: string;
  source: SourceAttribution;
}

export interface RelatedImage {
  url: string;
  alt: LocalizedText;
  relatedTrendOriginal: string;
  source: SourceAttribution;
}

export interface CountrySnapshot {
  countryCode: CountryCode;
  countryName: LocalizedText;
  region: string;
  representativeCity: string;
  timeZone: string;
  trends: TrendKeyword[];
  weather: WeatherReading;
  image: RelatedImage;
}

export interface ValidationIssue {
  path: string;
  message: string;
}

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; issues: ValidationIssue[] };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const nonEmpty = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isIsoDate = (value: unknown): value is string =>
  nonEmpty(value) && Number.isFinite(Date.parse(value));

const isHttpUrl = (value: unknown): value is string => {
  if (!nonEmpty(value)) return false;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

export function isValidIanaTimeZone(value: unknown): value is string {
  if (!nonEmpty(value)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value }).format(0);
    return value.includes("/") || value === "UTC";
  } catch {
    return false;
  }
}

function validateLocalized(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isObject(value)) {
    issues.push({ path, message: "must be localized text" });
    return;
  }
  for (const locale of SUPPORTED_LOCALES) {
    if (!nonEmpty(value[locale])) issues.push({ path: `${path}.${locale}`, message: "is required" });
  }
}

function validateSource(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isObject(value)) {
    issues.push({ path, message: "source attribution is required" });
    return;
  }
  for (const field of ["name", "region", "aggregation"] as const) {
    if (!nonEmpty(value[field])) issues.push({ path: `${path}.${field}`, message: "is required" });
  }
  if (!isHttpUrl(value.url)) issues.push({ path: `${path}.url`, message: "must be an HTTP(S) URL" });
}

export function validateCountrySnapshot(input: unknown): ValidationResult<CountrySnapshot> {
  const issues: ValidationIssue[] = [];
  if (!isObject(input)) return { ok: false, issues: [{ path: "$", message: "must be an object" }] };

  const catalogEntry = COUNTRY_CATALOG.find((entry) => entry.code === input.countryCode);
  if (!catalogEntry) issues.push({ path: "countryCode", message: "must be a supported launch country" });
  validateLocalized(input.countryName, "countryName", issues);
  if (!nonEmpty(input.region)) issues.push({ path: "region", message: "is required" });
  if (!nonEmpty(input.representativeCity)) issues.push({ path: "representativeCity", message: "is required" });
  if (!isValidIanaTimeZone(input.timeZone)) issues.push({ path: "timeZone", message: "must be a valid IANA time zone" });
  if (catalogEntry) {
    if (input.region !== catalogEntry.region) issues.push({ path: "region", message: "must match the country catalog" });
    if (input.timeZone !== catalogEntry.timeZone) issues.push({ path: "timeZone", message: "must match the representative time zone" });
    if (input.representativeCity !== catalogEntry.representativeCity) issues.push({ path: "representativeCity", message: "must match the representative city" });
  }

  if (!Array.isArray(input.trends) || input.trends.length < 3 || input.trends.length > 5) {
    issues.push({ path: "trends", message: "must contain 3 to 5 keywords" });
  } else {
    let primaryCount = 0;
    input.trends.forEach((trend, index) => {
      const path = `trends.${index}`;
      if (!isObject(trend)) {
        issues.push({ path, message: "must be an object" });
        return;
      }
      if (!nonEmpty(trend.original)) issues.push({ path: `${path}.original`, message: "is required" });
      validateLocalized(trend.translations, `${path}.translations`, issues);
      validateLocalized(trend.summary, `${path}.summary`, issues);
      if (!isIsoDate(trend.observedAt)) issues.push({ path: `${path}.observedAt`, message: "must be an ISO timestamp" });
      validateSource(trend.source, `${path}.source`, issues);
      if (trend.primary === true) primaryCount += 1;
      else if (trend.primary !== false) issues.push({ path: `${path}.primary`, message: "must be boolean" });
    });
    if (primaryCount !== 1) issues.push({ path: "trends", message: "must have exactly one primary keyword" });
  }

  if (!isObject(input.weather)) {
    issues.push({ path: "weather", message: "is required" });
  } else {
    if (!nonEmpty(input.weather.location)) issues.push({ path: "weather.location", message: "is required" });
    validateLocalized(input.weather.condition, "weather.condition", issues);
    if (typeof input.weather.temperature !== "number" || !Number.isFinite(input.weather.temperature)) issues.push({ path: "weather.temperature", message: "must be finite" });
    if (input.weather.unit !== "C" && input.weather.unit !== "F") issues.push({ path: "weather.unit", message: "must explicitly be C or F" });
    if (!isIsoDate(input.weather.observedAt)) issues.push({ path: "weather.observedAt", message: "must be an ISO timestamp" });
    validateSource(input.weather.source, "weather.source", issues);
  }

  if (!isObject(input.image)) {
    issues.push({ path: "image", message: "is required" });
  } else {
    if (!isHttpUrl(input.image.url)) issues.push({ path: "image.url", message: "must be an HTTP(S) URL" });
    validateLocalized(input.image.alt, "image.alt", issues);
    if (!nonEmpty(input.image.relatedTrendOriginal)) issues.push({ path: "image.relatedTrendOriginal", message: "is required" });
    validateSource(input.image.source, "image.source", issues);
    if (Array.isArray(input.trends)) {
      const primary = input.trends.find((trend) => isObject(trend) && trend.primary === true);
      if (primary && input.image.relatedTrendOriginal !== primary.original) {
        issues.push({ path: "image.relatedTrendOriginal", message: "must identify the primary keyword" });
      }
    }
  }

  return issues.length === 0
    ? { ok: true, value: input as unknown as CountrySnapshot }
    : { ok: false, issues };
}

