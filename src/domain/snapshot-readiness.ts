import {
  validateCountrySnapshot,
  type CountryCode,
  type CountrySnapshot,
  type ValidationIssue,
} from "./country-snapshot.ts";

export const TREND_FRESHNESS_MS = 6 * 60 * 60 * 1_000;
export const WEATHER_FRESHNESS_MS = 3 * 60 * 60 * 1_000;
export const TIME_ACCURACY_MS = 60 * 1_000;

export type SnapshotStatus = "ready" | "stale" | "partial" | "failed";

export interface ReadinessResult {
  countryCode?: CountryCode;
  status: SnapshotStatus;
  launchReady: boolean;
  reasons: string[];
  issues: ValidationIssue[];
}

function ageInMs(timestamp: string, now: Date): number {
  return now.getTime() - Date.parse(timestamp);
}

export function isFresh(timestamp: string, now: Date, maximumAgeMs: number): boolean {
  const age = ageInMs(timestamp, now);
  return Number.isFinite(age) && age >= 0 && age <= maximumAgeMs;
}

export function evaluateSnapshotReadiness(input: unknown, now: Date): ReadinessResult {
  if (!Number.isFinite(now.getTime())) throw new TypeError("now must be a valid Date");
  const validation = validateCountrySnapshot(input);
  const candidate = typeof input === "object" && input !== null
    ? input as Partial<CountrySnapshot>
    : undefined;
  const countryCode = candidate?.countryCode;

  if (!validation.ok) {
    const hasIdentity = typeof countryCode === "string";
    return {
      countryCode,
      status: hasIdentity ? "partial" : "failed",
      launchReady: false,
      reasons: [hasIdentity ? "required-data-missing-or-invalid" : "country-identity-missing"],
      issues: validation.issues,
    };
  }

  const reasons: string[] = [];
  if (!validation.value.trends.every((trend) => isFresh(trend.observedAt, now, TREND_FRESHNESS_MS))) {
    reasons.push("trend-stale");
  }
  if (!isFresh(validation.value.weather.observedAt, now, WEATHER_FRESHNESS_MS)) {
    reasons.push("weather-stale");
  }

  return {
    countryCode: validation.value.countryCode,
    status: reasons.length === 0 ? "ready" : "stale",
    launchReady: reasons.length === 0,
    reasons,
    issues: [],
  };
}

export interface LaunchCoverage {
  pass: boolean;
  launchReadyCount: number;
  regions: string[];
  missingRequiredCountries: CountryCode[];
}

export function evaluateLaunchCoverage(snapshots: unknown[], now: Date): LaunchCoverage {
  const ready = snapshots.flatMap((snapshot) => {
    const result = evaluateSnapshotReadiness(snapshot, now);
    if (!result.launchReady) return [];
    return [snapshot as CountrySnapshot];
  });
  const codes = new Set(ready.map((snapshot) => snapshot.countryCode));
  const regions = [...new Set(ready.map((snapshot) => snapshot.region))];
  const required: CountryCode[] = ["KR", "JP", "US"];
  const missingRequiredCountries = required.filter((code) => !codes.has(code));
  return {
    pass: codes.size >= 8 && regions.length >= 3 && missingRequiredCountries.length === 0,
    launchReadyCount: codes.size,
    regions,
    missingRequiredCountries,
  };
}

export interface ZonedDateTimeParts {
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
  timeZoneName: string;
}

export function getZonedDateTimeParts(instant: Date, timeZone: string): ZonedDateTimeParts {
  if (!Number.isFinite(instant.getTime())) throw new TypeError("instant must be a valid Date");
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "shortOffset",
  }).formatToParts(instant);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    year: value("year"), month: value("month"), day: value("day"),
    hour: value("hour"), minute: value("minute"), timeZoneName: value("timeZoneName"),
  };
}

