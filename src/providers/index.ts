import type { CountrySnapshot } from "../domain/country-snapshot.ts";
import { evaluateSnapshotReadiness, type ReadinessResult } from "../domain/snapshot-readiness.ts";
import { loadDataBundle, type DataMode } from "./data-provider.ts";

export * from "./data-provider.ts";

export interface CountryDataBundle {
  mode: DataMode;
  snapshots: CountrySnapshot[];
  readiness: ReadinessResult[];
  launchReadyCount: number;
  fetchedAt: string;
  providerMessage?: string;
}

/** Safe application entry point: live access requires both mode and approval. */
export async function loadCountryData(now = new Date()): Promise<CountryDataBundle> {
  const mode = process.env.WORLD_NOW_DATA_MODE === "live" ? "live" : "demo";
  const bundle = await loadDataBundle(mode === "demo"
    ? { mode, now: () => now }
    : {
        mode,
        endpoint: process.env.WORLD_NOW_PROVIDER_ENDPOINT ?? "",
        approved: process.env.WORLD_NOW_PROVIDER_APPROVED === "true",
        killSwitch: process.env.WORLD_NOW_PROVIDER_KILL_SWITCH === "true",
        now: () => now,
      });
  const snapshots = bundle.items.flatMap((item) => item.snapshot ? [item.snapshot] : []);
  const readiness = bundle.mode === "demo"
    ? snapshots.map((snapshot): ReadinessResult => ({
        countryCode: snapshot.countryCode,
        status: "partial",
        launchReady: false,
        reasons: ["demo-data-never-launch-ready"],
        issues: [],
      }))
    : snapshots.map((snapshot) => evaluateSnapshotReadiness(snapshot, now));
  return {
    mode: bundle.mode,
    snapshots,
    readiness,
    launchReadyCount: readiness.filter((result) => result.launchReady).length,
    fetchedAt: bundle.generatedAt,
    ...(bundle.errors.length > 0 ? { providerMessage: bundle.errors.join("; ") } : {}),
  };
}
