import type { Locale } from "./locale.ts";

export type Translation =
  | { status: "translated"; text: string; locale: Locale }
  | { status: "unavailable"; locale: Locale; reason?: string };

export interface LocalizedTrend {
  id: string;
  countryCode: string;
  sourceLocale: string;
  originalKeyword: string;
  originalSummary: string;
  translation: Translation;
  translatedSummary?: string;
  sourceName?: string;
  observedAt?: string;
}

export interface ContentPresentation {
  original: { keyword: string; summary: string; locale: string };
  translation:
    | { status: "translated"; keyword: string; summary?: string; locale: Locale }
    | { status: "unavailable"; locale: Locale; reason?: string };
}

/** Keeps source text and translated text in separate, explicit fields. */
export function presentTrend(trend: LocalizedTrend): ContentPresentation {
  const original = {
    keyword: trend.originalKeyword,
    summary: trend.originalSummary,
    locale: trend.sourceLocale,
  };
  if (trend.translation.status === "unavailable") {
    return { original, translation: { ...trend.translation } };
  }
  return {
    original,
    translation: {
      ...trend.translation,
      keyword: trend.translation.text,
      ...(trend.translatedSummary ? { summary: trend.translatedSummary } : {}),
    },
  };
}

export interface TranslationReviewRow {
  id: string;
  countryCode: string;
  sourceLocale: string;
  targetLocale: Locale;
  originalKeyword: string;
  translatedKeyword: string;
  originalSummary: string;
  translatedSummary: string;
  sourceName: string;
  observedAt: string;
  meaningReversal: string;
  subjectError: string;
  properNounError: string;
  majorError: string;
  reviewerNotes: string;
}

export function createTranslationReviewRows(
  trends: readonly LocalizedTrend[],
  targetLocale: Locale,
  sampleSize = 20,
): TranslationReviewRow[] {
  if (!Number.isInteger(sampleSize) || sampleSize < 1) throw new RangeError("sampleSize must be positive");
  return trends
    .filter((trend) => trend.translation.locale === targetLocale)
    .slice(0, sampleSize)
    .map((trend) => ({
      id: trend.id,
      countryCode: trend.countryCode,
      sourceLocale: trend.sourceLocale,
      targetLocale,
      originalKeyword: trend.originalKeyword,
      translatedKeyword: trend.translation.status === "translated" ? trend.translation.text : "[UNAVAILABLE]",
      originalSummary: trend.originalSummary,
      translatedSummary: trend.translation.status === "translated" ? trend.translatedSummary ?? "" : "[UNAVAILABLE]",
      sourceName: trend.sourceName ?? "",
      observedAt: trend.observedAt ?? "",
      meaningReversal: "",
      subjectError: "",
      properNounError: "",
      majorError: "",
      reviewerNotes: "",
    }));
}

function csvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function exportTranslationReviewCsv(rows: readonly TranslationReviewRow[]): string {
  const headers = Object.keys(rows[0] ?? {
    id: "", countryCode: "", sourceLocale: "", targetLocale: "", originalKeyword: "",
    translatedKeyword: "", originalSummary: "", translatedSummary: "", sourceName: "", observedAt: "",
    meaningReversal: "", subjectError: "", properNounError: "", majorError: "", reviewerNotes: "",
  }) as (keyof TranslationReviewRow)[];
  return [headers.map(csvCell).join(","), ...rows.map((row) => headers.map((key) => csvCell(row[key])).join(","))].join("\r\n");
}
