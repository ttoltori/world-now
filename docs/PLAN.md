# 세계는 지금 — Development Plan

> Source of Truth: `docs/SPEC.md` v2  
> 구현 원칙: 요구사항을 축소하지 않는다. 외부 계약·법률·원어민·사용자 검증은 코드로 위조하지 않고 별도 출시 게이트로 남긴다.

## 1. Delivery Strategy

출시 후보는 Vinext 기반 React/TypeScript 웹 애플리케이션으로 구축한다. 화면은 서버에서 준비된 국가 스냅샷을 받아 렌더링하고, 브라우저는 현지 시각 갱신·언어 전환·키워드 맥락 열기만 담당한다. 트렌드·날씨·이미지 공급자는 교체 가능한 공통 provider 계약 뒤에 두며, 승인되지 않은 실시간 공급자를 임의 연결하지 않는다.

개발 환경에서는 출처와 `DEMO` 상태가 명확한 고정 fixture를 사용한다. 운영 모드는 승인된 스냅샷 endpoint 또는 운영자가 제공한 JSON을 요구하고, 조건 미충족 데이터는 launch-ready 국가 수에 포함하지 않는다. 시간대·신선도·번역·부분 장애 판정은 UI와 분리된 공통 도메인 모듈에서 수행한다.

## 2. Architecture Boundaries

| 경계 | 책임 | 금지 |
|---|---|---|
| `src/domain` | 국가 스냅샷, 신선도, locale, 시간대, 검증 규칙 | React, 네트워크, 저장소 의존 |
| `src/providers` | 승인된 endpoint/fixture를 도메인 모델로 변환 | UI 문구·레이아웃 결정 |
| `src/i18n` | ko/ja/en UI 사전과 locale 결정 | 콘텐츠 원문 덮어쓰기 |
| `app` / `src/components` | 조간판 UI, 상호작용, 접근성 | 공급자별 처리·법적 승인 추정 |
| `tests` | 단위·통합·렌더링·접근성·실패 fixture | 운영 연동을 검증했다고 가장하기 |

## 3. Phases

### Phase 0 — Specification Traceability

- PLAN/TASKS를 AC 단위로 고정하고 누락 검사를 둔다.
- 결과물과 외부/인간 게이트를 분리한다.

### Phase 1 — Project Foundation

- Sites 호환 Vinext 프로젝트, TypeScript, lint, test, build, VS Code 디버깅 구성
- 공통 도메인 타입, 국가 카탈로그, 환경 설정과 예제 환경변수

### Phase 2 — Data and Locale Core

- snapshot schema 검증, 신선도/launch-ready 판정, 부분 장애 모델
- IANA 시간대 및 DST, 날씨 위치·단위
- IP/브라우저/사용자 선택 locale 우선순위 및 지속성
- ko/ja/en UI와 원문/번역 분리

### Phase 3 — Product Experience

- 국가 타일 중심 첫 화면과 대표 화제 위계
- 키워드 맥락 패널, 출처/관측 시각, 이미지 귀속
- 모바일/데스크톱 반응형과 키보드·스크린리더 지원
- 로딩·지연·부분 실패·DEMO 상태

### Phase 4 — Operations and Safety

- 승인 endpoint adapter, timeout/retry 상한, 캐시·Kill Switch
- 개인정보 최소 처리, 비밀정보 제거 로그, 데이터 권한 문서 템플릿
- 이미지·번역 검수 데이터와 운영 체크리스트

### Phase 5 — Verification and Release Handoff

- 기존/신규 테스트, lint, typecheck, production build
- 브라우저에서 대표 뷰포트·상호작용·접근성·실패 상태 검증
- EVIDENCE와 개발자가이드 작성
- 운영자·원어민·ko/ja/en 사용자 검증은 수행 전 상태를 명시하고 실제 승인 없이는 PASS로 기록하지 않음

## 4. Dependency Order

```mermaid
flowchart LR
  A["명세 추적"] --> B["프로젝트 기반"]
  B --> C["도메인·데이터"]
  B --> D["국제화"]
  C --> E["국가 타일 UI"]
  D --> E
  E --> F["장애·운영 안전"]
  E --> G["접근성·반응형"]
  F --> H["통합 검증"]
  G --> H
  H --> I["증거·가이드·배포"]
```

## 5. Parallel Work Windows

- 기반 완료 후 도메인/데이터와 국제화 사전을 병렬 진행할 수 있다.
- UI 골격 완료 후 접근성 검증과 운영 adapter/장애 fixture를 병렬 진행할 수 있다.
- 문서 증거 수집은 각 task 완료 시 누적하며 마지막에 한꺼번에 추정 작성하지 않는다.

## 6. Release Gates

### Code-complete gate

- 모든 자동 테스트, lint, typecheck, build PASS
- fixture와 승인 endpoint 양쪽의 상태 전이 검증
- launch-ready 수 계산이 stale/placeholder/failed 데이터를 배제
- 대표 뷰포트와 키보드 흐름 검증

### Operational launch gate

- 최소 8개 국가의 승인된 트렌드·날씨·이미지·번역 데이터 확보
- 공급자별 약관/라이선스/보존/중단 승인
- locale별 원어민 20건 번역 검수
- ko/ja/en 각 2명의 Human Verification
- 실제 배포 환경 성능 측정과 운영자 승인

Operational launch gate가 완료되지 않으면 결과물은 **launch candidate / DEMO**이며 운영 출시 PASS로 기록하지 않는다.

## 7. Definition of Done

1. TASKS의 모든 코드 작업이 Done When을 충족한다.
2. 24개 AC가 EVIDENCE에서 PASS / BLOCKED / NOT RUN 중 하나로 근거와 함께 매핑된다.
3. BLOCKED는 외부 계약 또는 실제 사람 검증처럼 Agent가 정직하게 대체할 수 없는 항목만 허용한다.
4. `docs/SPEC.md`, `docs/PLAN.md`, `docs/TASKS.md`, `docs/EVIDENCE.md`, `docs/개발자가이드.md`가 존재한다.
5. `.vscode/launch.json`에서 로컬 서버와 테스트를 실행/디버깅할 수 있다.
