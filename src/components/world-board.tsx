"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { CountrySnapshot, SupportedLocale, TrendKeyword } from "@/src/domain/country-snapshot.ts";
import type { CountryDataBundle } from "@/src/providers/index.ts";
import { loadPersistedLocale, persistLocale } from "@/src/i18n/locale.ts";
import { t } from "@/src/i18n/messages.ts";

interface WorldBoardProps {
  initialLocale: SupportedLocale;
  bundle: CountryDataBundle;
}

interface SelectedTrend {
  country: CountrySnapshot;
  trend: TrendKeyword;
}

const localeLabels: Record<SupportedLocale, string> = { ko: "한국어", ja: "日本語", en: "English" };
const localeTags: Record<SupportedLocale, string> = { ko: "ko-KR", ja: "ja-JP", en: "en-US" };

function formatObserved(value: string, locale: SupportedLocale): string {
  return new Intl.DateTimeFormat(localeTags[locale], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function LocalClock({ timeZone, locale, initialNow }: { timeZone: string; locale: SupportedLocale; initialNow: string }) {
  const [now, setNow] = useState(() => new Date(initialNow));
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const parts = new Intl.DateTimeFormat(localeTags[locale], {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  return <time dateTime={now.toISOString()}>{parts}</time>;
}

function CountryTile({
  snapshot,
  locale,
  status,
  onSelect,
  index,
  initialNow,
}: {
  snapshot: CountrySnapshot;
  locale: SupportedLocale;
  status: string;
  onSelect: (selection: SelectedTrend, trigger: HTMLButtonElement) => void;
  index: number;
  initialNow: string;
}) {
  const primary = snapshot.trends.find((trend) => trend.primary) ?? snapshot.trends[0];
  const [imageFailed, setImageFailed] = useState(false);
  const translatedPrimary = primary.translations[locale];
  const isDelayed = status !== "ready";

  return (
    <article className={`country-tile tile-${index + 1}`} aria-labelledby={`country-${snapshot.countryCode}`}>
      <div className="tile-image" aria-hidden={imageFailed}>
        {!imageFailed ? (
          <Image width={800} height={600} unoptimized priority={index < 4} sizes="(max-width: 620px) 50vw, (max-width: 1100px) 50vw, 25vw" src={snapshot.image.url} alt={snapshot.image.alt[locale]} onError={() => setImageFailed(true)} />
        ) : (
          <div className="image-fallback" role="img" aria-label={snapshot.image.alt[locale]}>{snapshot.countryCode}</div>
        )}
        <div className="image-wash" />
      </div>

      <div className="tile-content">
        <header className="country-heading">
          <div>
            <span className="country-code">{snapshot.countryCode}</span>
            <h2 id={`country-${snapshot.countryCode}`}>{snapshot.countryName[locale]}</h2>
          </div>
          <span className={`status-mark ${isDelayed ? "is-delayed" : ""}`}>
            {isDelayed ? t(locale, "delayed") : "LIVE"}
          </span>
        </header>

        <div className="local-strip">
          <div>
            <span className="eyebrow">{t(locale, "localTime")} · {snapshot.representativeCity}</span>
            <strong><LocalClock timeZone={snapshot.timeZone} locale={locale} initialNow={initialNow} /></strong>
          </div>
          <div className="weather-reading">
            <span>{snapshot.weather.condition[locale]}</span>
            <strong>{Math.round(snapshot.weather.temperature)}°{snapshot.weather.unit}</strong>
          </div>
        </div>

        <div className="lead-story">
          <span className="eyebrow">01 / {t(locale, "trends")}</span>
          <button type="button" className="lead-button" onClick={(event) => onSelect({ country: snapshot, trend: primary }, event.currentTarget)}>
            <span lang="und" className="original-keyword">{primary.original}</span>
            <strong>{translatedPrimary}</strong>
            <span className="summary">{primary.summary[locale]}</span>
            <span className="read-context">{t(locale, "details")} <span aria-hidden="true">↗</span></span>
          </button>
        </div>

        <ol className="trend-list" start={2} aria-label={t(locale, "trends")}>
          {snapshot.trends.filter((trend) => !trend.primary).map((trend) => (
            <li key={trend.original}>
              <button type="button" onClick={(event) => onSelect({ country: snapshot, trend }, event.currentTarget)}>
                <span lang="und">{trend.original}</span>
                <strong>{trend.translations[locale]}</strong>
              </button>
            </li>
          ))}
        </ol>

        <footer className="tile-meta">
          <span>{t(locale, "observedAt")} {formatObserved(primary.observedAt, locale)}</span>
          <a href={snapshot.image.source.url} target="_blank" rel="noreferrer">{t(locale, "imageCredit")} · {snapshot.image.source.name}</a>
        </footer>
      </div>
    </article>
  );
}

export function WorldBoard({ initialLocale, bundle }: WorldBoardProps) {
  const [locale, setLocale] = useState<SupportedLocale>(initialLocale);
  const [selected, setSelected] = useState<SelectedTrend | null>(null);
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  const closeButton = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const stored = loadPersistedLocale(window.localStorage);
    if (stored) queueMicrotask(() => setLocale(stored));
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    if (selected) closeButton.current?.focus();
  }, [selected]);

  useEffect(() => {
    if (!selected) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeTrend();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  });

  const statusByCountry = useMemo(() => new Map(bundle.readiness.map((item) => [item.countryCode, item.status])), [bundle.readiness]);

  function changeLocale(next: SupportedLocale) {
    setLocale(next);
    persistLocale(window.localStorage, next);
  }

  function openTrend(selection: SelectedTrend, trigger: HTMLButtonElement) {
    returnFocus.current = trigger;
    setSelected(selection);
  }

  function closeTrend() {
    setSelected(null);
    window.requestAnimationFrame(() => returnFocus.current?.focus());
  }

  return (
    <main className="world-shell">
      <header className="masthead">
        <div className="brand-block">
          <p className="edition-line">{t(locale, "edition")} · {new Intl.DateTimeFormat(localeTags[locale], { dateStyle: "long" }).format(new Date(bundle.fetchedAt))}</p>
          <h1>{t(locale, "boardTitle")}</h1>
          <p className="intro-line">{t(locale, "intro")}</p>
        </div>
        <div className="masthead-controls">
          <label htmlFor="locale-select">{t(locale, "language")}</label>
          <select id="locale-select" value={locale} onChange={(event) => changeLocale(event.target.value as SupportedLocale)}>
            {Object.entries(localeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </header>

      <section className={`source-banner ${bundle.mode === "demo" ? "is-demo" : "is-live"}`} aria-label={t(locale, "dataStatus")}>
        <strong>{bundle.mode === "demo" ? t(locale, "demoNotice") : t(locale, "liveNotice")}</strong>
        <span>{bundle.mode === "demo" ? t(locale, "demoDetail") : `${bundle.launchReadyCount} ${t(locale, "readyCount")}`}</span>
      </section>

      <section className="country-grid" aria-label={t(locale, "trends")}>
        {bundle.snapshots.map((snapshot, index) => (
          <CountryTile key={snapshot.countryCode} snapshot={snapshot} locale={locale} status={statusByCountry.get(snapshot.countryCode) ?? "failed"} onSelect={openTrend} index={index} initialNow={bundle.fetchedAt} />
        ))}
      </section>

      <footer className="site-footer">
        <span>WORLD NOW / {bundle.mode.toUpperCase()}</span>
        <span>{bundle.snapshots.length} COUNTRIES · {bundle.launchReadyCount} LAUNCH-READY</span>
      </footer>

      {selected && (
        <div className="dialog-backdrop" role="presentation">
          <section className="context-dialog" role="dialog" aria-modal="true" aria-labelledby="context-title">
            <button ref={closeButton} type="button" className="close-button" onClick={closeTrend} aria-label={t(locale, "close")}>×</button>
            <span className="dialog-country">{selected.country.countryName[locale]} · {selected.country.countryCode}</span>
            <p className="dialog-original" lang="und">{t(locale, "original")} / {selected.trend.original}</p>
            <h2 id="context-title">{selected.trend.translations[locale]}</h2>
            <p className="dialog-summary">{selected.trend.summary[locale]}</p>
            <dl className="source-facts">
              <div><dt>{t(locale, "source")}</dt><dd><a href={selected.trend.source.url} target="_blank" rel="noreferrer">{selected.trend.source.name}</a></dd></div>
              <div><dt>{t(locale, "observedAt")}</dt><dd>{formatObserved(selected.trend.observedAt, locale)}</dd></div>
              <div><dt>Scope</dt><dd>{selected.trend.source.region} · {selected.trend.source.aggregation}</dd></div>
            </dl>
          </section>
        </div>
      )}
    </main>
  );
}
