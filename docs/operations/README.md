# 운영 게이트 인덱스

이 디렉터리는 `TASK-013`과 `AC-DATA-001`, `AC-DATA-003`, `AC-DATA-004`, `AC-I18N-005`, `AC-VISUAL-002`, `AC-PRIVACY-001`, `AC-OPS-001`의 운영 증거 템플릿이다. 문서 작성만으로 승인이 완료되지 않는다.

## 상태 규칙

| 상태 | 의미 | 운영 사용 |
|---|---|---|
| `PENDING` | 검토 또는 증거가 없음 | 금지 |
| `BLOCKED` | 계약·법률·품질 문제로 진행 불가 | 금지 |
| `APPROVED` | 책임자가 증거를 확인하고 날짜와 이름을 기록함 | 승인 범위에서만 허용 |
| `REVOKED` | 기존 승인이 철회됨 | 즉시 중단 |

빈 상태, 담당자 미정, 링크가 없는 승인 주장은 모두 `PENDING`으로 간주한다. 공급자별 Kill Switch는 `APPROVED` 전에도 작동 가능해야 한다.

## 문서

- [공급자 승인 매트릭스](provider-approval-matrix.md)
- [개인정보 및 지식재산 처리](privacy-and-ip-handling.md)
- [신선도·캐시·재시도·중단 런북](data-operations-runbook.md)
- [번역 검수 체크리스트](translation-review-checklist.md)
- [이미지 검수 체크리스트](image-review-checklist.md)

## 릴리스 판정

1. 운영에 연결되는 모든 공급자 행이 `APPROVED`인지 확인한다.
2. 각 승인 행에 책임자, 승인일, 범위, 만료/재검토일, 원문 증거 링크가 있는지 확인한다.
3. 개인정보·번역·이미지 체크리스트의 필수 항목이 모두 PASS인지 확인한다.
4. `PENDING`, `BLOCKED`, `REVOKED` 항목을 정상 운영 데이터로 표시하지 않는다.
5. 증거 경로와 실행 결과를 `docs/EVIDENCE.md`에 연결한다. 실제 책임자 확인 전에는 해당 AC를 PASS로 기록하지 않는다.

