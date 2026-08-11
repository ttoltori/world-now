import assert from "node:assert/strict";
import test from "node:test";

import {
  LOCALE_STORAGE_KEY,
  createTranslationReviewRows,
  exportTranslationReviewCsv,
  loadPersistedLocale,
  messages,
  persistLocale,
  presentTrend,
  resolveLocale,
  resolveLocaleWithStorage,
  validateMessageCatalogs,
} from "../src/i18n/index.ts";

test("locale priority is user > IP hint > browser > English", () => {
  assert.equal(resolveLocale({ userLocale: "ja", ipLocale: "ko", browserLocales: ["en-US"] }), "ja");
  assert.equal(resolveLocale({ ipLocale: "ko", browserLocales: ["ja-JP"] }), "ko");
  assert.equal(resolveLocale({ ipLocale: "fr", browserLocales: ["fr-FR", "ja-JP"] }), "ja");
  assert.equal(resolveLocale({ ipLocale: null, browserLocales: ["fr-FR"] }), "en");
});

test("persisted choice survives, overrides detection, and storage errors are safe", () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  assert.equal(persistLocale(storage, "ja-JP"), true);
  assert.equal(values.get(LOCALE_STORAGE_KEY), "ja");
  assert.equal(loadPersistedLocale(storage), "ja");
  assert.equal(resolveLocaleWithStorage(storage, { ipLocale: "ko", browserLocales: "en-US" }), "ja");
  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  assert.equal(loadPersistedLocale(broken), undefined);
  assert.equal(persistLocale(broken, "ko"), false);
  assert.equal(resolveLocaleWithStorage(broken, { ipLocale: "ko" }), "ko");
  assert.equal(persistLocale(storage, "fr"), false);
});

test("ko, ja, and en dictionaries have identical complete keys", () => {
  assert.deepEqual(validateMessageCatalogs(), []);
  assert.deepEqual(Object.keys(messages.ko).sort(), Object.keys(messages.en).sort());
  assert.deepEqual(Object.keys(messages.ja).sort(), Object.keys(messages.en).sort());
  assert.deepEqual(validateMessageCatalogs({ ...messages, ja: { ...messages.ja, source: "" } }), ["ja.source: missing or empty"]);
});

const fixture = (index, status = "translated") => ({
  id: `trend-${index}`,
  countryCode: index % 2 ? "JP" : "US",
  sourceLocale: index % 2 ? "ja" : "en",
  originalKeyword: index === 0 ? "=source formula" : `original ${index}`,
  originalSummary: `source summary ${index}`,
  translation: status === "translated"
    ? { status, locale: "ko", text: `번역 ${index}` }
    : { status, locale: "ko", reason: "provider timeout" },
  translatedSummary: `번역 설명 ${index}`,
  sourceName: "fixture",
  observedAt: "2026-08-11T00:00:00Z",
});

test("presentation preserves original and represents translation failure without invention", () => {
  const success = presentTrend(fixture(1));
  assert.equal(success.original.keyword, "original 1");
  assert.equal(success.translation.status, "translated");
  const failure = presentTrend(fixture(2, "unavailable"));
  assert.equal(failure.original.keyword, "original 2");
  assert.deepEqual(failure.translation, { status: "unavailable", locale: "ko", reason: "provider timeout" });
  assert.equal("keyword" in failure.translation, false);
});

test("review export produces a bounded 20-item professional review sheet", () => {
  const rows = createTranslationReviewRows(Array.from({ length: 23 }, (_, index) => fixture(index)), "ko");
  assert.equal(rows.length, 20);
  assert.equal(rows[0].meaningReversal, "");
  assert.equal(rows[0].properNounError, "");
  const csv = exportTranslationReviewCsv(rows);
  assert.equal(csv.split("\r\n").length, 21);
  assert.match(csv, /reviewerNotes/);
  assert.match(csv, /"'=source formula"/);
});
