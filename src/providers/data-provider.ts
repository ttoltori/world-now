import { COUNTRY_CATALOG, type CountrySnapshot, type LocalizedText } from "../domain/country-snapshot.ts";
import { evaluateSnapshotReadiness, type SnapshotStatus } from "../domain/snapshot-readiness.ts";

export type DataMode = "demo" | "live";
export type ProviderItemStatus = SnapshotStatus | "demo";

export interface ProviderItem {
  snapshot?: CountrySnapshot;
  countryCode?: string;
  status: ProviderItemStatus;
  launchReady: boolean;
  reasons: string[];
}

export interface DataBundle {
  mode: DataMode;
  generatedAt: string;
  items: ProviderItem[];
  errors: string[];
  disabled: boolean;
}

export interface LiveProviderOptions {
  mode: "live";
  endpoint: string;
  approved: boolean;
  killSwitch?: boolean;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  now?: () => Date;
}

export interface DemoProviderOptions {
  mode: "demo";
  now?: () => Date;
}

export type ProviderOptions = LiveProviderOptions | DemoProviderOptions;

interface DemoEditorial {
  countryName: LocalizedText;
  condition: LocalizedText;
  imageUrl: string;
  imageAlt: LocalizedText;
  topics: Array<{ original: string; translations: LocalizedText; summary: LocalizedText }>;
}

const text = (ko: string, ja: string, en: string): LocalizedText => ({ ko, ja, en });

const DEMO_EDITORIAL: Record<string, DemoEditorial> = {
  KR: {
    countryName: text("대한민국", "韓国", "South Korea"), condition: text("맑음", "晴れ", "Clear"),
    imageUrl: "/demo-images/kr.jpg",
    imageAlt: text("서울 도심의 야간 풍경", "ソウル都心の夜景", "Seoul city at night"),
    topics: [
      { original: "한강 드론 라이트 쇼", translations: text("한강 드론 라이트 쇼", "漢江ドローンライトショー", "Han River drone light show"), summary: text("한강 밤하늘을 수놓는 대규모 드론 공연의 관람 시간과 명당이 화제입니다.", "漢江の夜空を彩る大規模ドローン公演の時間と観覧場所が注目されています。", "Viewing times and riverside spots for a large drone show over the Han River are drawing attention.") },
      { original: "프로야구 순위", translations: text("프로야구 순위", "韓国プロ野球順位", "KBO standings"), summary: text("시즌 순위 경쟁", "シーズン順位争い", "Season standings race") },
      { original: "서울 독립서점", translations: text("서울 독립서점", "ソウル独立書店", "Seoul indie bookstores"), summary: text("동네 책방 탐방", "街の書店巡り", "Neighborhood bookshop guide") },
    ],
  },
  JP: {
    countryName: text("일본", "日本", "Japan"), condition: text("구름 조금", "晴れ時々曇り", "Partly cloudy"),
    imageUrl: "/demo-images/jp.jpg",
    imageAlt: text("도쿄 시부야의 거리", "東京・渋谷の街並み", "A street scene in Shibuya, Tokyo"),
    topics: [
      { original: "渋谷盆踊り", translations: text("시부야 봉오도리", "渋谷盆踊り", "Shibuya Bon Odori"), summary: text("시부야 한복판에서 열리는 여름 전통 춤 축제의 교통 통제와 참가 방법이 관심사입니다.", "渋谷中心部で開かれる夏の盆踊りの交通規制と参加方法が話題です。", "Road closures and how to join the summer dance festival in central Shibuya are being discussed.") },
      { original: "高校野球", translations: text("고교야구", "高校野球", "High school baseball"), summary: text("전국대회 경기 결과", "全国大会の試合結果", "National tournament results") },
      { original: "山の日", translations: text("산의 날", "山の日", "Mountain Day"), summary: text("연휴 등산 정보", "連休の登山情報", "Holiday hiking information") },
    ],
  },
  US: {
    countryName: text("미국", "アメリカ", "United States"), condition: text("비", "雨", "Rain"),
    imageUrl: "/demo-images/us.jpg",
    imageAlt: text("뉴욕 맨해튼 거리", "ニューヨーク・マンハッタンの街路", "A Manhattan street in New York"),
    topics: [
      { original: "Perseid meteor shower", translations: text("페르세우스 유성우", "ペルセウス座流星群", "Perseid meteor shower"), summary: text("도시 불빛을 피해 유성우를 볼 수 있는 절정 시각과 관측 장소가 검색되고 있습니다.", "街明かりを避けて流星群を見られるピーク時刻と観測場所が検索されています。", "Peak viewing times and dark-sky locations for seeing the meteor shower away from city lights are trending.") },
      { original: "WNBA standings", translations: text("WNBA 순위", "WNBA順位", "WNBA standings"), summary: text("플레이오프 경쟁", "プレーオフ争い", "Playoff race") },
      { original: "back to school", translations: text("개학 준비", "新学期準備", "back to school"), summary: text("학용품과 일정", "学用品と日程", "Supplies and schedules") },
    ],
  },
  GB: {
    countryName: text("영국", "イギリス", "United Kingdom"), condition: text("흐림", "曇り", "Overcast"),
    imageUrl: "/demo-images/gb.jpg",
    imageAlt: text("런던 웨스트민스터의 거리", "ロンドン・ウェストミンスターの街", "A street near Westminster in London"),
    topics: [
      { original: "Edinburgh Fringe", translations: text("에든버러 프린지", "エディンバラ・フリンジ", "Edinburgh Fringe"), summary: text("세계 최대 공연예술 축제에서 입소문 난 작품과 당일표를 찾는 관심이 높습니다.", "世界最大級の舞台芸術祭で評判の作品と当日券への関心が高まっています。", "People are looking for word-of-mouth shows and same-day tickets at the major performing arts festival.") },
      { original: "Premier League fixtures", translations: text("프리미어리그 일정", "プレミアリーグ日程", "Premier League fixtures"), summary: text("시즌 경기 일정", "シーズン試合日程", "Season match schedule") },
      { original: "rail strikes", translations: text("철도 파업", "鉄道ストライキ", "rail strikes"), summary: text("운행 변경 정보", "運行変更情報", "Service change information") },
    ],
  },
  DE: {
    countryName: text("독일", "ドイツ", "Germany"), condition: text("맑음", "晴れ", "Sunny"),
    imageUrl: "/demo-images/de.jpg",
    imageAlt: text("베를린 브란덴부르크 문", "ベルリンのブランデンブルク門", "Brandenburg Gate in Berlin"),
    topics: [
      { original: "Museumsnacht Berlin", translations: text("베를린 박물관의 밤", "ベルリン博物館の夜", "Berlin Long Night of Museums"), summary: text("밤늦게까지 여러 박물관을 한 장의 티켓으로 도는 동선과 특별 프로그램이 주목받고 있습니다.", "深夜まで複数の博物館を一枚の券で巡るルートと特別企画が注目されています。", "Routes and special programs for visiting multiple museums late at night on one ticket are in focus.") },
      { original: "Bundesliga Start", translations: text("분데스리가 개막", "ブンデスリーガ開幕", "Bundesliga opening"), summary: text("새 시즌 팀 전력", "新シーズンの戦力", "New-season team form") },
      { original: "Deutschlandticket", translations: text("독일 교통권", "ドイツチケット", "Germany ticket"), summary: text("지역 교통 이용법", "地域交通の利用方法", "Regional transit guide") },
    ],
  },
  BR: {
    countryName: text("브라질", "ブラジル", "Brazil"), condition: text("소나기", "にわか雨", "Showers"),
    imageUrl: "/demo-images/br.jpg",
    imageAlt: text("리우데자네이루 해안과 산", "リオデジャネイロの海岸と山", "Rio de Janeiro coast and mountains"),
    topics: [
      { original: "Festival de Cinema de Gramado", translations: text("그라마두 영화제", "グラマド映画祭", "Gramado Film Festival"), summary: text("브라질 영화 신작과 수상 후보, 레드카펫 일정이 문화면의 관심을 모으고 있습니다.", "ブラジル映画の新作、受賞候補、レッドカーペット日程が文化面で注目されています。", "New Brazilian films, award contenders and red-carpet schedules are drawing cultural interest.") },
      { original: "Brasileirão", translations: text("브라질 세리이 A", "ブラジレイロ", "Brasileirão"), summary: text("리그 순위 경쟁", "リーグ順位争い", "League standings race") },
      { original: "frente fria", translations: text("한랭전선", "寒冷前線", "cold front"), summary: text("남부 기온 변화", "南部の気温変化", "Southern temperature shift") },
    ],
  },
  IN: {
    countryName: text("인도", "インド", "India"), condition: text("몬순 비", "モンスーンの雨", "Monsoon rain"),
    imageUrl: "/demo-images/in.jpg",
    imageAlt: text("아그라의 타지마할", "アグラのタージ・マハル", "The Taj Mahal in Agra"),
    topics: [
      { original: "Independence Day preparations", translations: text("독립기념일 준비", "独立記念日の準備", "Independence Day preparations"), summary: text("기념식 교통 통제와 국기 게양 행사, 주요 도시의 보안 안내가 확인되고 있습니다.", "記念式典の交通規制、国旗掲揚行事、主要都市の警備案内が確認されています。", "People are checking ceremony road closures, flag-hoisting events and security guidance in major cities.") },
      { original: "monsoon update", translations: text("몬순 상황", "モンスーン情報", "monsoon update"), summary: text("지역별 강우 예보", "地域別の降雨予報", "Regional rainfall forecast") },
      { original: "cricket schedule", translations: text("크리켓 일정", "クリケット日程", "cricket schedule"), summary: text("대표팀 경기 시간", "代表戦の時間", "National team match times") },
    ],
  },
  AU: {
    countryName: text("호주", "オーストラリア", "Australia"), condition: text("바람", "風", "Windy"),
    imageUrl: "/demo-images/au.jpg",
    imageAlt: text("시드니 오페라하우스와 항구", "シドニー・オペラハウスと港", "Sydney Opera House and harbour"),
    topics: [
      { original: "National Science Week", translations: text("국가 과학 주간", "ナショナル・サイエンス・ウィーク", "National Science Week"), summary: text("전국 박물관과 학교에서 열리는 무료 과학 행사와 가족 프로그램이 관심을 얻고 있습니다.", "全国の博物館や学校で開かれる無料の科学イベントと家族向け企画が注目されています。", "Free science events and family programs at museums and schools nationwide are attracting interest.") },
      { original: "AFL ladder", translations: text("AFL 순위", "AFL順位", "AFL ladder"), summary: text("파이널 진출 경쟁", "ファイナル進出争い", "Finals race") },
      { original: "southern lights", translations: text("남극광", "南極光", "southern lights"), summary: text("오로라 관측 가능성", "オーロラ観測の可能性", "Aurora viewing chances") },
    ],
  },
};

export function createDemoSnapshots(now: Date): CountrySnapshot[] {
  return COUNTRY_CATALOG.map((country, countryIndex) => {
    const editorial = DEMO_EDITORIAL[country.code];
    const source = {
      name: "DEMO — synthetic fixture",
      url: "https://example.invalid/world-now-demo",
      region: country.region,
      aggregation: "DEMO data; not observed activity",
    };
    const trends = editorial.topics.map((topic, index) => ({
      ...topic,
      observedAt: now.toISOString(),
      source,
      primary: index === 0,
    }));
    return {
      countryCode: country.code,
      countryName: editorial.countryName,
      region: country.region,
      representativeCity: country.representativeCity,
      timeZone: country.timeZone,
      trends,
      weather: {
        location: country.representativeCity,
        condition: editorial.condition,
        temperature: 20 + countryIndex,
        unit: "C",
        observedAt: now.toISOString(),
        source,
      },
      image: {
        url: editorial.imageUrl,
        alt: editorial.imageAlt,
        relatedTrendOriginal: trends[0].original,
        source: { ...source, name: "DEMO — Unsplash fixture image", url: "https://unsplash.com" },
      },
    };
  });
}

export function sanitizeProviderError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  return raw
    .replace(/([?&](?:key|token|api[_-]?key|secret)=)[^&\s]+/gi, "$1[REDACTED]")
    .replace(/\bBearer\s+[A-Za-z0-9._~+/-]+/gi, "Bearer [REDACTED]")
    .replace(/\b(?:sk|pk)_[A-Za-z0-9_-]{8,}\b/g, "[REDACTED]")
    .slice(0, 300);
}

function emptyLiveBundle(now: Date, error: string, disabled = false): DataBundle {
  return { mode: "live", generatedAt: now.toISOString(), items: [], errors: [error], disabled };
}

async function fetchOnce(fetchImpl: typeof fetch, endpoint: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new Error("Provider request timed out")), timeoutMs);
  try {
    return await fetchImpl(endpoint, { signal: controller.signal, headers: { accept: "application/json" } });
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchWithOneRetry(fetchImpl: typeof fetch, endpoint: string, timeoutMs: number): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetchOnce(fetchImpl, endpoint, timeoutMs);
      if (response.ok) return response;
      if (response.status < 500 || attempt === 1) throw new Error(`Provider HTTP ${response.status}`);
      lastError = new Error(`Provider HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
      if (attempt === 1) break;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Provider request failed");
}

export async function loadDataBundle(options: ProviderOptions): Promise<DataBundle> {
  const now = options.now?.() ?? new Date();
  if (options.mode === "demo") {
    return {
      mode: "demo",
      generatedAt: now.toISOString(),
      items: createDemoSnapshots(now).map((snapshot) => ({
        snapshot,
        countryCode: snapshot.countryCode,
        status: "demo",
        launchReady: false,
        reasons: ["demo-data-never-launch-ready"],
      })),
      errors: [],
      disabled: false,
    };
  }

  if (options.killSwitch) return emptyLiveBundle(now, "Live provider disabled by kill switch", true);
  if (!options.approved) return emptyLiveBundle(now, "Live endpoint is not approved");
  if (!/^https:\/\//i.test(options.endpoint)) return emptyLiveBundle(now, "Approved live endpoint must use HTTPS");

  try {
    const response = await fetchWithOneRetry(options.fetchImpl ?? fetch, options.endpoint, options.timeoutMs ?? 5_000);
    const payload: unknown = await response.json();
    if (typeof payload !== "object" || payload === null || !Array.isArray((payload as { snapshots?: unknown }).snapshots)) {
      return emptyLiveBundle(now, "Provider payload must contain a snapshots array");
    }
    const snapshots = (payload as { snapshots: unknown[] }).snapshots;
    const items = snapshots.map((snapshot): ProviderItem => {
      const readiness = evaluateSnapshotReadiness(snapshot, now);
      return {
        snapshot: readiness.issues.length === 0 ? snapshot as CountrySnapshot : undefined,
        countryCode: readiness.countryCode,
        status: readiness.status,
        launchReady: readiness.launchReady,
        reasons: readiness.reasons,
      };
    });
    return { mode: "live", generatedAt: now.toISOString(), items, errors: [], disabled: false };
  } catch (error) {
    return emptyLiveBundle(now, sanitizeProviderError(error));
  }
}
