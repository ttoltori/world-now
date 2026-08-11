import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

const scenario = String.raw`
import assert from "node:assert/strict";
import { loadDataBundle, sanitizeProviderError } from "./src/providers/data-provider.ts";
import { loadCountryData } from "./src/providers/index.ts";
const now = new Date("2026-08-11T12:00:00Z");
const demo = await loadDataBundle({ mode: "demo", now: () => now });
assert.equal(demo.items.length, 8);
assert.ok(demo.items.every((item) => item.status === "demo" && item.launchReady === false));
assert.ok(demo.items.every((item) => item.snapshot.trends.every((trend) => trend.source.name.startsWith("DEMO"))));
process.env.WORLD_NOW_DATA_MODE = "demo";
const appBundle = await loadCountryData(now);
assert.equal(appBundle.snapshots.length, 8);
assert.equal(appBundle.launchReadyCount, 0);

let calls = 0;
const retryingFetch = async () => {
  calls += 1;
  if (calls === 1) return new Response("failure", { status: 503 });
  return new Response(JSON.stringify({ snapshots: demo.items.map((item) => ({
    ...item.snapshot,
    image: { ...item.snapshot.image, url: "https://approved.example/image.jpg" },
  })) }), { status: 200 });
};
const live = await loadDataBundle({ mode: "live", endpoint: "https://approved.example/snapshots", approved: true, fetchImpl: retryingFetch, now: () => now });
assert.equal(calls, 2);
assert.equal(live.items.length, 8);
assert.ok(live.items.every((item) => item.launchReady));

calls = 0;
const failed = await loadDataBundle({ mode: "live", endpoint: "https://approved.example/snapshots", approved: true, fetchImpl: async () => { calls += 1; throw new Error("Bearer secret-token ?api_key=visible-secret"); }, now: () => now });
assert.equal(calls, 2);
assert.ok(failed.errors[0].includes("[REDACTED]"));
assert.ok(!failed.errors[0].includes("secret-token"));
assert.ok(!failed.errors[0].includes("visible-secret"));

calls = 0;
const killed = await loadDataBundle({ mode: "live", endpoint: "https://approved.example", approved: true, killSwitch: true, fetchImpl: async () => { calls += 1; return new Response(); }, now: () => now });
assert.equal(killed.disabled, true);
assert.equal(calls, 0);

const unapproved = await loadDataBundle({ mode: "live", endpoint: "https://unknown.example", approved: false, now: () => now });
assert.equal(unapproved.items.length, 0);
assert.match(unapproved.errors[0], /not approved/);

calls = 0;
const timeout = await loadDataBundle({ mode: "live", endpoint: "https://approved.example", approved: true, timeoutMs: 5, fetchImpl: (_url, init) => new Promise((_resolve, reject) => { calls += 1; init.signal.addEventListener("abort", () => reject(init.signal.reason)); }), now: () => now });
assert.equal(calls, 2);
assert.equal(timeout.items.length, 0);
assert.ok(timeout.errors.length === 1);
assert.equal(sanitizeProviderError("https://x.test?a=1&token=abc123"), "https://x.test?a=1&token=[REDACTED]");
`;

test("provider safety, validation, demo and live contracts", () => {
  const result = spawnSync(process.execPath, ["--experimental-strip-types", "--input-type=module", "--eval", scenario], {
    cwd: process.cwd(), encoding: "utf8", timeout: 15_000,
  });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
});
