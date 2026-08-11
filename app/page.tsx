import type { Metadata } from "next";
import { headers } from "next/headers";
import { WorldBoard } from "@/src/components/world-board";
import { resolveLocale } from "@/src/i18n/locale.ts";
import { loadCountryData } from "@/src/providers/index.ts";

export const metadata: Metadata = {
  title: "세계는 지금 — The world, now",
  description: "여덟 나라의 시간, 날씨와 지금의 관심사를 한 화면에서 만나는 세계 조간판.",
};

const ipLocaleByCountry: Record<string, "ko" | "ja" | "en"> = {
  KR: "ko",
  JP: "ja",
};

export default async function Home() {
  const requestHeaders = await headers();
  const country = requestHeaders.get("cf-ipcountry")?.toUpperCase() ?? "";
  const browserLocales = requestHeaders.get("accept-language") ?? "";
  const initialLocale = resolveLocale({
    ipLocale: ipLocaleByCountry[country] ?? "en",
    browserLocales,
  });
  const bundle = await loadCountryData(new Date());

  return <WorldBoard initialLocale={initialLocale} bundle={bundle} />;
}
