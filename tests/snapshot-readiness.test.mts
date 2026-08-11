import assert from "node:assert/strict";
import test from "node:test";
import { COUNTRY_CATALOG } from "../src/domain/country-snapshot.ts";
import {
  evaluateLaunchCoverage, evaluateSnapshotReadiness, getZonedDateTimeParts,
  TREND_FRESHNESS_MS, WEATHER_FRESHNESS_MS,
} from "../src/domain/snapshot-readiness.ts";
import { makeSnapshot } from "./country-snapshot.test.mts";

const NOW = new Date("2026-08-11T12:00:00.000Z");
const isoBefore = (milliseconds: number) => new Date(NOW.getTime() - milliseconds).toISOString();

test("freshness boundaries include exactly 6h trends and 3h weather", () => {
  const snapshot = makeSnapshot("KR", isoBefore(TREND_FRESHNESS_MS));
  snapshot.weather.observedAt = isoBefore(WEATHER_FRESHNESS_MS);
  assert.deepEqual(evaluateSnapshotReadiness(snapshot, NOW).status, "ready");

  snapshot.trends[0].observedAt = isoBefore(TREND_FRESHNESS_MS + 1);
  assert.deepEqual(evaluateSnapshotReadiness(snapshot, NOW).status, "stale");
  assert.equal(evaluateSnapshotReadiness(snapshot, NOW).launchReady, false);
});

test("future observations are not treated as fresh", () => {
  const snapshot = makeSnapshot("KR", new Date(NOW.getTime() + 1).toISOString());
  snapshot.weather.observedAt = new Date(NOW.getTime() + 1).toISOString();
  assert.equal(evaluateSnapshotReadiness(snapshot, NOW).status, "stale");
});

test("missing provider field is partial while missing identity is failed", () => {
  const partial = makeSnapshot("KR", NOW.toISOString());
  delete (partial as Partial<typeof partial>).weather;
  assert.equal(evaluateSnapshotReadiness(partial, NOW).status, "partial");
  assert.equal(evaluateSnapshotReadiness({}, NOW).status, "failed");
});

test("launch coverage excludes stale countries and requires eight unique countries", () => {
  const snapshots = COUNTRY_CATALOG.map(({ code }) => makeSnapshot(code, NOW.toISOString()));
  assert.equal(evaluateLaunchCoverage(snapshots, NOW).pass, true);
  snapshots[7].weather.observedAt = isoBefore(WEATHER_FRESHNESS_MS + 1);
  const coverage = evaluateLaunchCoverage(snapshots, NOW);
  assert.equal(coverage.pass, false);
  assert.equal(coverage.launchReadyCount, 7);
});

test("IANA formatting handles date boundaries and US DST transition", () => {
  const seoul = getZonedDateTimeParts(new Date("2026-08-11T16:30:00Z"), "Asia/Seoul");
  assert.deepEqual([seoul.year, seoul.month, seoul.day, seoul.hour, seoul.minute], ["2026", "08", "12", "01", "30"]);

  const before = getZonedDateTimeParts(new Date("2026-03-08T06:30:00Z"), "America/New_York");
  const after = getZonedDateTimeParts(new Date("2026-03-08T07:30:00Z"), "America/New_York");
  assert.deepEqual([before.hour, before.minute, before.timeZoneName], ["01", "30", "GMT-5"]);
  assert.deepEqual([after.hour, after.minute, after.timeZoneName], ["03", "30", "GMT-4"]);
});
