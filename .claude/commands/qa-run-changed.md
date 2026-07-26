---
description: 새로 추가/수정된 시나리오·테스트만 골라 실행한다 (git 변경 기준)
allowed-tools: Bash(*), Read(*), Write(*), Glob(*)
argument-hint: "[프로젝트이름] (생략하면 전 프로젝트의 변경분)"
---

# 변경/추가분 테스트 (3 실행모드 중 3)

방금 **새로 추가하거나 수정한 시나리오·테스트만** 골라 돌린다.
(대화로 "이 메뉴에 이런 케이스 추가해줘" → 시나리오/코드 갱신 후, 그 부분만 빠르게 검증하는 용도)

"변경"의 기준 = **git 에서 감지되는 변경**(커밋 이후 수정·신규 추가). code-free 유지.

## 입력
- `$ARGUMENTS` = 프로젝트 이름(선택). 주면 그 프로젝트 폴더로 범위를 좁힌다. 없으면 전 프로젝트.

## 0. git 확인
- git 저장소가 아니면: "이 기능은 git 저장소에서만 동작해요. 대신 /qa-run <이름> 으로 특정 프로젝트를 돌리세요" 안내 후 종료.

## 1. 변경된 파일 감지
커밋된 기준(HEAD) 대비 **수정/신규(untracked 포함)** 를 모두 잡는다.
범위 경로 = `test/specs/<이름>` 과 `test/scenarios/<이름>` (이름 없으면 `test/specs` `test/scenarios` 전체).
```
# 수정/추가된 추적 파일
git diff --name-only HEAD -- <경로>
# 아직 추적 안 된 신규 파일
git ls-files --others --exclude-standard -- <경로>
```
두 목록을 합쳐 중복 제거한다.

## 2. 실행할 spec 결정
- 변경 목록 중 `.spec.ts` → 그대로 실행 대상.
- 변경 목록 중 `.md`(시나리오)만 바뀌고 대응 `.spec.ts` 변경이 없으면:
  → 같은 이름의 spec 이 있으면 그것도 실행 대상에 포함.
  → spec 자체가 아직 없으면: "시나리오는 바뀌었지만 테스트코드가 아직 없어요. 먼저 /qa-testgen <이름> 을 해주세요" 라고 그 항목을 알려준다.
- 실행 대상 spec 이 하나도 없으면: "변경된 테스트가 없어요" 안내 후 종료.

## 3. 실행
결정된 spec 파일들만 경로로 지정해 실행한다.
```
PLAYWRIGHT_HTML_REPORT="test/reports/_changed/html" \
  npx playwright test <spec경로들...> \
  --reporter=html,line \
  --output "test/reports/_changed/artifacts"
```
- 무엇을 왜 실행하는지 먼저 요약: "변경 감지 → 다음 3개 테스트만 실행: …"
- 루트 잔여물 생기면 삭제.

## 4. 요약 + 안내
`test/reports/_changed/summary.md` 에 무엇이 변경돼서 무엇을 돌렸는지 + 결과를 적는다.
```
✅ 변경분 테스트 완료
  실행: 3개 (변경 감지된 것만)
  통과 3 / 실패 0

📄 리포트:  /qa-report _changed
```
- 전체 회귀가 필요하면 /qa-run-all 을 권한다.

## 규칙
- "변경"은 git 기준이다. 이미 커밋된 뒤에는 그 변경이 "변경분"에서 빠진다(정상). 새 작업분만 잡는다.
- 비밀번호 출력 금지, 로그 도배 금지.
