# 세계는 지금 — Verification Evidence

> 기준 명세: `docs/SPEC.md` v2  
> 검증일: 2026-08-11 (Asia/Seoul)  
> 판정 범위: 코드 완료 및 launch candidate. 외부 공급자 승인과 실제 Human Verification 전에는 운영 런칭으로 판정하지 않는다.

## 1. Executive Result

| 게이트 | 결과 | 근거 |
|---|---|---|
| Unit tests | PASS | 19/19 |
| Server-render integration tests | PASS | 2/2 |
| Lint | PASS | ESLint 오류·경고 0 |
| Typecheck | PASS | `tsc --noEmit` |
| Production build | PASS | Vinext 5단계 build 완료, `/` route 산출 |
| Browser Agent verification | PASS | 1440×900 및 360×800, 상호작용·locale·오류 확인 |
| Performance budget | PASS | 5회 중앙값 LCP 2,240ms, interactive 2,283.6ms, CLS 0 |
| Approved live data | BLOCKED | 공급자 승인·계약·endpoint 미제공; 앱은 정직한 DEMO 상태 |
| Native-speaker review | BLOCKED | ko/ja/en 검토자 미배정 |
| Target-user Human Verification | BLOCKED | ko/ja/en 각 2명 세션 미수행 |
| Sites production deployment | NOT RUN | 외부 source repository 전송은 사용자 명시적 배포 승인이 필요하여 중단 |

## 2. Automated Evidence

### 2.1 Final command run

2026-08-11 최종 소스에서 순차 실행:

```text
npm.cmd run lint       PASS
npm.cmd run typecheck  PASS
npm.cmd test           PASS
  unit                 19/19 PASS
  production build     PASS
  rendered HTML        2/2 PASS
```

검증된 주요 상태:

- 정상/결측/잘못된 국가 스냅샷
- 8개국, 한국·일본·미국 필수, 5개 권역
- 트렌드 6시간, 날씨 3시간 경계 및 미래 시각 거부
- stale/partial/failed의 launch-ready 제외
- IANA 시간대, 날짜 경계, 미국 DST
- 사용자 선택 > IP locale hint > browser locale > English
- locale 지속성, 저장소 실패 안전성
- ko/ja/en 사전 키 동등성
- 원문/번역 경계 및 번역 실패
- 20건 번역 검수 CSV와 수식 주입 방지
- DEMO 강제 launch-ready 제외
- live endpoint HTTPS·승인 gate, timeout, 1회 제한 재시도, Kill Switch
- 공급자 오류의 credential 제거
- starter preview 제거 및 제품 SSR

### 2.2 Performance

환경:

- production build / `vinext start`
- Chrome headless, Lighthouse 13.0.1 mobile profile
- viewport: Lighthouse mobile 기본값
- network: simulated 4G, RTT 100ms, throughput 4,000Kbps
- CPU slowdown: 4×
- 반복: 5회

| Run | Performance | LCP | Interactive | CLS |
|---|---:|---:|---:|---:|
| release-1 | 0.98 | 2,240ms | 2,255.0ms | 0 |
| release-2 | 0.98 | 2,240ms | 2,285.8ms | 0 |
| release-3 | 0.98 | 2,240ms | 2,283.0ms | 0 |
| release-4 | 0.98 | 2,240ms | 2,290.8ms | 0 |
| release-5 | 0.98 | 2,240ms | 2,283.6ms | 0 |
| **Median** | **0.98** | **2,240ms** | **2,283.6ms** | **0** |

Pass condition: LCP ≤2,500ms, interactive ≤3,500ms, CLS ≤0.1.  
Raw evidence: `docs/evidence/lighthouse/release-1.json` through `release-5.json`.

## 3. Browser Agent Evidence

### 3.1 Desktop 1440×900

- title: `세계는 지금 — The world, now`
- country tiles: 8
- initial viewport intersecting tiles: 4
- error overlay: 없음
- 대표 화제: Han River drone light show, Shibuya Bon Odori, Perseid meteor shower, Edinburgh Fringe
- 국가 타일이 마케팅 히어로 없이 첫 콘텐츠를 지배

### 3.2 Mobile 360×800

- country tiles: 8
- initial viewport intersecting tiles: 4
- horizontal overflow: 없음
- error overlay: 없음
- 두 열에서 국가명·현지 시각·날씨·대표 키워드·한 줄 설명·상세 진입이 판독 가능

### 3.3 Interaction and locale

- 대표 화제 버튼으로 dialog 열기: PASS
- dialog에 번역 제목, 원문, 한 줄 맥락, 출처, 관측 시각: PASS
- Escape 닫기 및 trigger 초점 복귀 코드 경로: PASS
- English → 한국어 전환: `html[lang=ko]`, 제목과 DEMO 고지 전환 PASS
- reload 후 사용자 locale 유지: PASS
- 새 탭 최종 console error/warning: 0
- hydration mismatch는 초기 검사에서 발견 후 서버/클라이언트 동일 기준 시각을 전달하도록 수정했고 재검증에서 0

### 3.4 Accessibility proxy

- `h1`: 1개
- images: 8개, alt 누락 0
- unnamed buttons: 0
- unnamed links: 0
- 언어 전환 시 document language 동기화
- 키보드로 상세 열기/닫기 가능

자동 proxy는 실제 스크린리더 사용자 평가를 대체하지 않는다.

## 4. AC Traceability

| Acceptance Criteria | 구현/Agent 판정 | 운영 런칭 판정 | 근거 |
|---|---|---|---|
| AC-CORE-001 | PASS | BLOCKED | 8 DEMO 타일·5권역·대표 viewport PASS; live 8개국 미승인 |
| AC-CORE-002 | PASS | BLOCKED | 필수 모델/렌더링 PASS; live content 미연결 |
| AC-CORE-003 | PASS | BLOCKED | dialog·정보 증가량 구조 PASS; 실제 출처 content 미연결 |
| AC-DATA-001 | PASS | BLOCKED | 6h/3h/1m 규칙 및 stale 배제 PASS; live data 없음 |
| AC-DATA-002 | PASS | BLOCKED | source region/aggregation 모델·화면 PASS; provider 검토 미완료 |
| AC-DATA-003 | PASS | BLOCKED | partial/stale/timeout/retry 테스트 PASS; live 장애훈련 미수행 |
| AC-DATA-004 | PASS(제어) | BLOCKED | 승인 전 연결 차단; 계약·권리 승인 PENDING |
| AC-I18N-001 | PASS | PASS | IP country hint/browser/en fallback tests |
| AC-I18N-002 | PASS | PASS | UI 전환·reload 지속성 browser PASS |
| AC-I18N-003 | PASS | BLOCKED | 원문/번역/실패 모델 PASS; live translation 미연결 |
| AC-I18N-004 | PASS | PASS | 세 locale 사전 동등성, browser ko 전환 |
| AC-I18N-005 | PASS(도구) | BLOCKED | 20건 검수 export 구현; 원어민 검수 미수행 |
| AC-TIME-001 | PASS | PASS | IANA·DST tests, browser clocks |
| AC-WEATHER-001 | PASS | BLOCKED | 위치·단위 schema/UI PASS; live weather 미연결 |
| AC-VISUAL-001 | PASS(Agent) | BLOCKED | 신문 편집판, 공통 골격, 금지 패턴 없음; 6명 Human gate 미수행 |
| AC-VISUAL-002 | PASS(제어) | BLOCKED | 키워드 연결·alt·fallback 구현; 운영 이미지 권리/Human gate 미수행 |
| AC-UX-001 | PASS | PASS | 계정·온보딩 없이 즉시 보드/상세 |
| AC-UX-002 | PASS | PASS | 1440×900, 360×800 browser evidence |
| AC-A11Y-001 | PASS(자동/Agent) | BLOCKED | lint·proxy·keyboard PASS; 실제 보조기술 Human 확인 미수행 |
| AC-PERF-001 | PASS | PASS | 5회 production Lighthouse 중앙값 충족 |
| AC-PRIVACY-001 | PASS(구현) | BLOCKED | raw IP 미저장·locale hint만 처리; 법률/운영자 승인 PENDING |
| AC-OPS-001 | PASS(구현) | BLOCKED | timeout/retry/kill switch/sanitization PASS; 실제 알림·provider 훈련 미수행 |
| AC-QUALITY-001 | PASS | PASS | lint/typecheck/test/build 최종 PASS |
| AC-DOCS-001 | PASS | PASS | launch.json, PLAN/TASKS/EVIDENCE/운영문서/개발자가이드 |

## 5. Explicitly Unverified External Work

다음은 구현 Agent가 완료했다고 주장할 수 없다.

1. 최소 8개국의 합법적이고 안정적인 트렌드 공급 계약
2. 날씨·번역·이미지의 상업 이용/재배포 승인
3. 운영 책임자의 provider approval matrix 서명
4. locale별 원어민의 20건 번역 검수
5. ko/ja/en 각 2명의 12~15분 Human Verification
6. 실제 배포 환경의 경보 수신자와 장애훈련
7. 출시 대상 지역의 개인정보·쿠키·콘텐츠 법률 검토
8. Sites project는 준비됐지만 source push와 production deployment는 수행하지 않음

이 항목들이 완료될 때까지 기본 모드는 `demo`, launch-ready 수는 0이며 화면에 “미리보기 데이터 · 실시간 아님”이 표시된다.
