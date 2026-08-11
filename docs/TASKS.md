# 세계는 지금 — Executable Tasks

> 모든 task는 `docs/SPEC.md` v2를 변경하지 않고 구현한다.  
> 상태 표기: `TODO` / `IN PROGRESS` / `DONE` / `BLOCKED`

## TASK-001 — AC 추적 및 프로젝트 기반

**Status:** DONE

**Covers:**
- AC-QUALITY-001
- AC-DOCS-001

**Work:** Sites 호환 Vinext/React/TypeScript 기반, test/lint/typecheck/build scripts, 환경 예제, VS Code 실행 구성을 만든다.

**Done When:** 깨끗한 설치 후 test, lint, typecheck, build 명령이 존재하고 `.vscode/launch.json`으로 개발 서버와 테스트를 실행할 수 있다.

## TASK-002 — 공통 국가 스냅샷 도메인

**Status:** DONE

**Covers:**
- AC-CORE-001
- AC-CORE-002
- AC-DATA-002
- AC-WEATHER-001

**Work:** UI/공급자와 독립적인 국가·날씨·트렌드·이미지·출처 모델과 런타임 검증을 구현한다.

**Done When:** 정상/결측/잘못된 데이터 단위 테스트가 PASS하고 8개국·3권역 및 필수 필드를 판정한다.

## TASK-003 — 신선도와 launch-ready 판정

**Status:** DONE

**Covers:**
- AC-DATA-001
- AC-DATA-003
- AC-TIME-001

**Work:** 고정 시계 기반 트렌드 6시간, 날씨 3시간, 시각 1분 규칙과 stale/partial/failed 상태를 구현한다.

**Done When:** 경계값, 날짜 경계, DST, stale 국가 제외, 부분 실패 단위 테스트가 PASS한다.

## TASK-004 — 공급자 adapter와 운영 안전장치

**Status:** DONE

**Covers:**
- AC-DATA-003
- AC-DATA-004
- AC-OPS-001
- AC-PRIVACY-001

**Work:** 명시적 DEMO fixture와 승인 endpoint adapter, timeout, 제한 재시도, Kill Switch, 비밀정보 제거 로그를 구현한다.

**Done When:** endpoint 성공/timeout/오류/kill-switch 테스트가 PASS하고, 승인되지 않은 데이터를 운영 정상 상태로 표시하지 않는다.

## TASK-005 — locale 결정과 지속성

**Status:** DONE

**Covers:**
- AC-I18N-001
- AC-I18N-002
- AC-PRIVACY-001

**Work:** 사용자 선택 > IP 힌트 > 브라우저 언어 > 영어 우선순위를 구현하고 정확한 IP를 저장하지 않는다.

**Done When:** 모든 우선순위와 실패 폴백, local storage 지속성 테스트가 PASS한다.

## TASK-006 — ko/ja/en UI와 콘텐츠 번역 경계

**Status:** DONE

**Covers:**
- AC-I18N-003
- AC-I18N-004
- AC-I18N-005

**Work:** 세 locale UI 사전, 누락 키 검사, 원문/번역 표시, 번역 실패 상태와 전문 검수용 export를 구현한다.

**Done When:** locale 키 동등성·원문 보존·번역 실패 테스트가 PASS하고 20건 검수표를 생성할 수 있다. 원어민 품질 판정은 별도 BLOCKED 게이트로 남긴다.

## TASK-007 — 세계 조간판 화면 골격

**Status:** DONE

**Covers:**
- AC-CORE-001
- AC-CORE-002
- AC-VISUAL-001
- AC-UX-001

**Work:** 마케팅 히어로 없이 국가 타일이 지배하는 첫 화면과 비교 가능한 공통 정보 순서를 구현한다.

**Done When:** 360×800에 판독 가능한 타일 2개, 1440×900에 4개가 우선 보이고 금지 디자인 체크리스트를 위반하지 않는다.

## TASK-008 — 키워드 맥락 상호작용

**Status:** DONE

**Covers:**
- AC-CORE-003
- AC-DATA-002
- AC-UX-001

**Work:** 대표 키워드의 원문·번역·사건/인물/행동 맥락·출처·시점을 보드 맥락 손실 없이 연다.

**Done When:** 마우스·키보드로 열고 닫을 수 있으며 초점 복귀와 정보 증가량 fixture 테스트가 PASS한다.

## TASK-009 — 이미지 관련성·귀속·안전 상태

**Status:** DONE

**Covers:**
- AC-VISUAL-002
- AC-DATA-004
- AC-A11Y-001

**Work:** 대표 키워드 연결, 라이선스/귀속, 대체 텍스트, 이미지 실패 fallback과 민감 주제 표시를 구현한다.

**Done When:** 무관 이미지/생성 이미지/귀속 누락 fixture가 정상 이미지로 인정되지 않고 이미지 실패에도 의미가 유지된다.

## TASK-010 — 반응형·접근성

**Status:** DONE

**Covers:**
- AC-UX-002
- AC-A11Y-001

**Work:** 모바일·태블릿·데스크톱 레이아웃, 키보드 초점, 스크린리더 이름, 색 외 상태 표현을 구현한다.

**Done When:** 대표 viewport E2E와 접근성 자동 검사에 치명적 위반이 없고 키보드 핵심 루프가 PASS한다.

## TASK-011 — 로딩·지연·부분 장애 경험

**Status:** DONE

**Covers:**
- AC-DATA-001
- AC-DATA-003
- AC-PERF-001

**Work:** 빈 화면 없이 보드 구조를 먼저 보이고 국가/필드 단위 stale·failed·demo 상태를 정직하게 표시한다.

**Done When:** 장애 fixture에서 나머지 국가가 탐색 가능하고 실패 타일이 launch-ready 수에서 제외되는 통합 테스트가 PASS한다.

## TASK-012 — 체감 성능 예산

**Status:** DONE

**Covers:**
- AC-PERF-001

**Work:** 초기 JS·이미지·폰트와 레이아웃 이동을 최적화하고 지정 모바일 프로필 측정 절차를 만든다.

**Done When:** 배포 유사 환경 5회 측정 중앙값의 LCP ≤2.5s, 상호작용 가능 ≤3.5s, CLS ≤0.1을 EVIDENCE에 기록한다.

## TASK-013 — 개인정보·데이터 권한 운영 문서

**Status:** DONE

**Covers:**
- AC-DATA-004
- AC-PRIVACY-001
- AC-OPS-001

**Work:** 공급자 권한표, IP 처리, 로그 보안, 캐시/보존/중단, 민감 이미지 검수 책임 템플릿을 작성한다.

**Done When:** 모든 운영 항목에 책임자/상태/증거 칸이 있고 미승인 항목이 자동으로 PASS 표시되지 않는다.

## TASK-014 — 자동 품질 게이트

**Status:** DONE

**Covers:**
- AC-QUALITY-001
- AC-CORE-001
- AC-I18N-004
- AC-A11Y-001

**Work:** 단위·통합·렌더링 테스트, lint, typecheck, production build를 실행하고 실패를 수정한다.

**Done When:** 기존 테스트 전체와 신규 테스트, lint, typecheck, build가 모두 PASS한다.

## TASK-015 — 브라우저 Agent 검증

**Status:** DONE

**Covers:**
- AC-CORE-001
- AC-CORE-002
- AC-CORE-003
- AC-DATA-001
- AC-I18N-002
- AC-I18N-003
- AC-VISUAL-001
- AC-VISUAL-002
- AC-UX-001
- AC-UX-002
- AC-A11Y-001
- AC-PERF-001

**Work:** 실제 개발 서버에서 locale, viewport, 키보드, 상세, 실패/DEMO 상태와 콘솔 오류를 검사한다.

**Done When:** 화면 캡처와 관찰 결과가 EVIDENCE에 있고 발견한 결함을 수정한다.

## TASK-016 — Human/운영 출시 게이트

**Status:** BLOCKED

**Covers:**
- AC-DATA-004
- AC-I18N-005
- AC-VISUAL-001
- AC-VISUAL-002
- AC-PRIVACY-001

**Work:** 운영 책임자 권한 승인, locale별 원어민 20건 검수, ko/ja/en 각 2명의 12~15분 세션을 수행한다.

**Done When:** SPEC의 Human Verification 및 운영 승인 조건이 실제 서명/기록으로 PASS한다. Agent가 사람을 가장해 완료하지 않는다.

## TASK-017 — 증거와 개발자 인계

**Status:** DONE

**Covers:**
- AC-QUALITY-001
- AC-DOCS-001
- AC-OPS-001

**Work:** AC별 EVIDENCE, 로컬 실행·환경변수·테스트·디버깅·배포·롤백 가이드와 미검증 외부 연동을 작성한다.

**Done When:** 새 개발자가 문서와 launch.json만으로 로컬 실행, 테스트, 디버깅, production build를 재현한다.
