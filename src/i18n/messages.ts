import type { Locale } from "./locale.ts";

export const en = {
  boardTitle: "The world, now",
  language: "Language",
  localTime: "Local time",
  weather: "Weather",
  trends: "Current interests",
  original: "Original",
  translation: "Translation",
  translationUnavailable: "Translation unavailable",
  source: "Source",
  observedAt: "Observed",
  lastUpdated: "Last updated",
  unavailable: "Unavailable",
  retrying: "Trying again",
  edition: "Morning edition",
  intro: "Eight places. One shared moment.",
  demoNotice: "Preview data — not live",
  demoDetail: "Connect an approved data provider before launch.",
  liveNotice: "Live sources connected",
  readyCount: "live countries",
  delayed: "Delayed",
  details: "Read the context",
  close: "Close",
  imageCredit: "Image",
  representativeCity: "Representative city",
  dataStatus: "Data status",
  updatedNow: "updated",
} as const;

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

export const ko: Messages = {
  boardTitle: "세계는 지금",
  language: "언어",
  localTime: "현지 시각",
  weather: "날씨",
  trends: "지금의 관심사",
  original: "원문",
  translation: "번역",
  translationUnavailable: "번역을 제공할 수 없음",
  source: "출처",
  observedAt: "관측 시각",
  lastUpdated: "마지막 갱신",
  unavailable: "제공되지 않음",
  retrying: "다시 시도 중",
  edition: "모닝 에디션",
  intro: "여덟 곳, 하나의 지금.",
  demoNotice: "미리보기 데이터 · 실시간 아님",
  demoDetail: "출시 전 승인된 데이터 공급자를 연결해야 합니다.",
  liveNotice: "실시간 출처 연결됨",
  readyCount: "개 국가 실시간",
  delayed: "지연됨",
  details: "맥락 읽기",
  close: "닫기",
  imageCredit: "이미지",
  representativeCity: "대표 도시",
  dataStatus: "데이터 상태",
  updatedNow: "갱신",
};

export const ja: Messages = {
  boardTitle: "世界はいま",
  language: "言語",
  localTime: "現地時刻",
  weather: "天気",
  trends: "いまの関心事",
  original: "原文",
  translation: "翻訳",
  translationUnavailable: "翻訳を利用できません",
  source: "出典",
  observedAt: "観測時刻",
  lastUpdated: "最終更新",
  unavailable: "利用できません",
  retrying: "再試行中",
  edition: "モーニング版",
  intro: "8つの場所、ひとつの今。",
  demoNotice: "プレビューデータ・リアルタイムではありません",
  demoDetail: "公開前に承認済みデータプロバイダーの接続が必要です。",
  liveNotice: "ライブソース接続済み",
  readyCount: "か国がライブ",
  delayed: "遅延",
  details: "背景を読む",
  close: "閉じる",
  imageCredit: "画像",
  representativeCity: "代表都市",
  dataStatus: "データ状態",
  updatedNow: "更新",
};

export const messages: Record<Locale, Messages> = { ko, ja, en };

export function validateMessageCatalogs(
  catalogs: Readonly<Record<string, Readonly<Record<string, unknown>>>> = messages,
): string[] {
  const expected = Object.keys(en).sort();
  const issues: string[] = [];
  for (const locale of ["ko", "ja", "en"] as const) {
    const catalog = catalogs[locale];
    if (!catalog) {
      issues.push(`${locale}: missing catalog`);
      continue;
    }
    for (const key of expected) {
      if (typeof catalog[key] !== "string" || catalog[key].trim() === "") {
        issues.push(`${locale}.${key}: missing or empty`);
      }
    }
    for (const key of Object.keys(catalog)) {
      if (!expected.includes(key)) issues.push(`${locale}.${key}: unexpected key`);
    }
  }
  return issues;
}

export function t(locale: Locale, key: MessageKey): string {
  return messages[locale][key];
}
