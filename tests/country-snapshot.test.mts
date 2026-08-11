import assert from "node:assert/strict";
import test from "node:test";
import { COUNTRY_CATALOG, validateCountrySnapshot } from "../src/domain/country-snapshot.ts";

const source = { name: "Provider", url: "https://example.com/source", region: "KR", aggregation: "Search activity" };

export function makeSnapshot(code = "KR", now = "2026-08-11T00:00:00.000Z") {
  const catalog = COUNTRY_CATALOG.find((entry) => entry.code === code)!;
  const text = () => ({ ko: "텍스트", ja: "テキスト", en: "Text" });
  const trends = ["alpha", "beta", "gamma"].map((original, index) => ({
    original, translations: text(), summary: text(), observedAt: now, source,
    primary: index === 0,
  }));
  return {
    countryCode: catalog.code, countryName: text(), region: catalog.region,
    representativeCity: catalog.representativeCity, timeZone: catalog.timeZone,
    trends, weather: { location: catalog.representativeCity as string, condition: text(), temperature: 22, unit: "C", observedAt: now, source },
    image: { url: "https://example.com/image.jpg", alt: text(), relatedTrendOriginal: "alpha", source },
  };
}

test("accepts a complete country snapshot with explicit source semantics", () => {
  assert.equal(validateCountrySnapshot(makeSnapshot()).ok, true);
});

test("rejects missing weather location, ambiguous unit, and missing translations", () => {
  const snapshot = makeSnapshot();
  snapshot.weather.location = "";
  snapshot.weather.unit = "°";
  snapshot.trends[0].translations.ja = "";
  const result = validateCountrySnapshot(snapshot);
  assert.equal(result.ok, false);
  if (!result.ok) {
    const paths = result.issues.map((issue) => issue.path);
    assert.ok(paths.includes("weather.location"));
    assert.ok(paths.includes("weather.unit"));
    assert.ok(paths.includes("trends.0.translations.ja"));
  }
});

test("requires 3-5 trends, one primary, and image linkage to that primary", () => {
  const snapshot = makeSnapshot();
  snapshot.trends = snapshot.trends.slice(0, 2);
  snapshot.image.relatedTrendOriginal = "unrelated";
  const result = validateCountrySnapshot(snapshot);
  assert.equal(result.ok, false);
  if (!result.ok) assert.ok(result.issues.some((issue) => issue.path === "trends"));
});

test("catalog contains eight countries including KR, JP and US across at least three regions", () => {
  assert.equal(new Set(COUNTRY_CATALOG.map(({ code }) => code)).size, 8);
  assert.ok(["KR", "JP", "US"].every((code) => COUNTRY_CATALOG.some((country) => country.code === code)));
  assert.ok(new Set(COUNTRY_CATALOG.map(({ region }) => region)).size >= 3);
});
