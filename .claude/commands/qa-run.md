---
description: 한 프로젝트의 테스트를 실행하고 Report.html(실패만 스크린샷)을 만든다
allowed-tools: Bash(*), Read(*), Write(*), Edit(*), Glob(*)
argument-hint: "[프로젝트이름] (예: /qa-run 결제서비스)"
---

# 단일 프로젝트 테스트 (3 실행모드 중 1)

**한 프로젝트**의 모든 테스트를 실행하고 리포트를 만든다.
전체는 `/qa-run-all`, 변경분만은 `/qa-run-changed` 를 쓴다.

## 입력
- `$ARGUMENTS` = 프로젝트 이름. 비어 있으면 `registry/apps.yaml` 의 앱 목록을 보여주고 고르게 한다.

## 0. 준비 확인
- `test/specs/<이름>/` 에 `.spec.ts` 가 있는지 확인. 없으면 "먼저 /qa-testgen <이름> 을 해주세요" 안내 후 종료.
- 로그인/주소는 `registry/apps.yaml` 에서 자동으로 읽힌다(스펙이 알아서 참조). 별도 .env 설정 불필요.

## 1. 실행
Playwright 프로젝트 이름으로 해당 프로젝트만 실행한다. 리포트/아티팩트는 프로젝트 폴더로 모은다.
```
PLAYWRIGHT_HTML_REPORT="test/reports/<이름>/html" \
  npx playwright test --project="<이름>" \
  --reporter=html,line \
  --output "test/reports/<이름>/artifacts"
```
- 실행 중엔 "테스트 실행 중… (케이스 N개)" 정도만 안내. 로그 원문 도배 금지.
- 실패로 끝나도 리포트는 생성되니 계속 진행.
- 루트에 `playwright-report/`, `test-results/` 가 생겼으면 지운다(잔여물).

## 2. 결과 요약 파싱
통과/실패/건너뜀 개수를 뽑는다. 실패 케이스는 이름 + 실패 이유 첫 줄만.

## 3. 요약 리포트
`test/reports/<이름>/summary.md` 작성:
```markdown
# <이름> 테스트 결과 — <오늘 날짜>

| 항목 | 수 |
|------|----|
| 전체 | 12 |
| ✅ 통과 | 10 |
| ❌ 실패 | 2 |
| ⏭ 건너뜀 | 0 |

## 실패 케이스
| ID | 시나리오 | 실패 이유 |
|----|----------|-----------|
| ... | ... | ... |
```

## 4. 마무리 안내
```
✅ 테스트 완료 — <이름>
  통과 10 / 실패 2 / 건너뜀 0

📄 리포트 보기:  /qa-report <이름>
요약:  test/reports/<이름>/summary.md
```
- 리포트는 `/qa-report` 로 열도록 안내(파일 더블클릭 금지).
- 실패가 있으면 고칠 위치 안내: 시나리오는 test/scenarios, 코드는 test/specs.

## 규칙
- 스크린샷을 일일이 열어보지 않는다(토큰 절약). 실패 경로만 안내.
- 비밀번호 화면 출력 금지. 로그 도배 금지.
