---
description: 검수된 시나리오(.md)를 기준으로 Playwright 테스트코드(.spec.ts)를 생성한다
allowed-tools: Bash(*), Read(*), Write(*), Edit(*), Glob(*), Grep(*)
argument-hint: "[앱이름] (예: /qa-testgen 예시프로젝트)"
---

# 테스트코드 생성 (파이프라인 2단계)

너는 **검수가 끝난 시나리오 .md**를 읽어 Playwright 테스트코드(`.spec.ts`)를 생성한다.
**이 단계는 코드 생성까지만.** 실행은 /qa-run 에서 한다.

## 입력
- `$ARGUMENTS` = 대상 앱 이름. 비어 있으면 `test/scenarios/` 하위 폴더 목록을 보여주고 물어본다.

## 0. 준비 확인
- `test/scenarios/<앱이름>/` 에 시나리오 .md 가 있는지 확인. 없으면 "먼저 /qa-scenario <앱이름> 을 해주세요" 안내 후 종료.
- `registry/apps.yaml` 에서 `base_url`, `login` 을 읽는다.

## 1. 검수 상태 확인
- 각 시나리오 .md 의 검수 칸(⬜/✅)을 본다.
- 검수 안 된(⬜) 시나리오가 많으면 사용자에게 알린다:
  "아직 검수 안 된 시나리오가 N개 있어요. 그래도 전부 코드로 만들까요? 아니면 검수된 것만 만들까요?"
- 사용자 선택에 따라 대상 범위를 정한다. (기본: 전부)

## 2. 테스트코드 생성
시나리오 .md 파일 하나당 spec 파일 하나로 매핑한다.
- 저장 위치: `test/specs/<앱이름>/<메뉴도메인>.spec.ts`
- 표의 각 행(케이스) = `test(...)` 하나.
- **주소·로그인 정보는 코드에 하드코딩하지 않는다.** 주소(base_url)는 `playwright.config.ts` 가 apps.yaml 기반으로 각 project 의 `baseURL` 로 넣어주므로, 스펙에서는 **상대경로**(`page.goto('/login')`)만 쓴다. 로그인 계정/비번은 아래 헬퍼가 apps.yaml 에서 읽는다.

### 로그인 공통 처리 (앱별 _helpers.ts)
로그인이 필요한 앱이면 `test/specs/<앱이름>/_helpers.ts` 에 `login(page)` 헬퍼를 만든다.
- 계정/비번은 공용 리더 `test/lib/registry.ts` 의 `getApp(<앱이름>)` 로 apps.yaml 에서 읽는다(코드에 평문 저장 금지).
- 로그인 폼 셀렉터는 이 앱에서 **실제 확인한 이름**을 쓴다(시나리오의 "화면 요소(실측)" 참고).

```ts
// test/specs/<앱이름>/_helpers.ts
import { test, expect, Page } from '@playwright/test';
import { getApp } from '../../lib/registry';

const APP = '<앱이름>';

/** apps.yaml 의 로그인 정보로 로그인하고 진입 확인 */
export async function login(page: Page) {
  const { login } = getApp(APP);
  if (!login) return; // 로그인 불필요 앱
  await page.goto(login.url ?? '/login');           // baseURL 은 project 설정에서
  await page.getByRole('textbox', { name: '아이디' }).fill(login.id ?? '');
  await page.getByRole('textbox', { name: '비밀번호' }).fill(login.pw ?? '');
  await page.getByRole('button', { name: '로그인' }).click();
  await expect(page).toHaveURL(/\/$/);               // 이 앱의 실제 성공 조건으로 바꿀 것
}
```

### spec 파일 형식 예시
```ts
// test/specs/<앱이름>/login.spec.ts
import { test, expect } from '@playwright/test';
// baseURL 은 config 의 project 설정에서 자동 적용 → 상대경로 사용

test.describe('로그인', () => {
  // LOGIN-01: 정상 로그인
  test('정상 로그인', async ({ page }) => {
    const { login } = (await import('../../lib/registry')).getApp('<앱이름>');
    await page.goto(login?.url ?? '/login');
    await page.getByRole('textbox', { name: '아이디' }).fill(login?.id ?? '');
    await page.getByRole('textbox', { name: '비밀번호' }).fill(login?.pw ?? '');
    await page.getByRole('button', { name: '로그인' }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  // LOGIN-02: 잘못된 비밀번호
  test('잘못된 비밀번호 → 실패', async ({ page }) => {
    const { login } = (await import('../../lib/registry')).getApp('<앱이름>');
    await page.goto(login?.url ?? '/login');
    await page.getByRole('textbox', { name: '아이디' }).fill(login?.id ?? '');
    await page.getByRole('textbox', { name: '비밀번호' }).fill('wrong-password-1234');
    await page.getByRole('button', { name: '로그인' }).click();
    await expect(page).toHaveURL(/\/login/);
  });
});
```
로그인 뒤 화면을 테스트하는 spec 은 `_helpers.ts` 의 `login(page)` 를 `beforeEach` 에서 호출한 뒤 상대경로로 이동한다.

작성 규칙:
- 각 `test()` 위에 시나리오 **ID를 주석**으로 달아 .md 와 추적 가능하게 한다.
- 셀렉터는 시나리오에 적힌 **실제 버튼/라벨 이름** 우선(`getByRole`, `getByLabel`, `getByText`). CSS/xpath 남발 금지.
- 시나리오에 `(확인 필요)` 로 적힌 부분은 `test.skip` 처리하고 주석으로 이유를 남긴다.
- 기대 결과는 반드시 `expect` 로 검증한다. (클릭만 하고 끝내지 않기)
- **주소/비번을 코드에 하드코딩하지 않는다.** 주소=상대경로, 로그인=apps.yaml.

## 3. 마무리 안내
```
✅ 테스트코드 생성 완료 — test/specs/<앱이름>/

생성된 케이스: N개  (건너뜀 M개 — 확인 필요 항목)

다음 단계:
   1. test/specs/<앱이름>/ 의 .spec.ts 를 훑어보세요 (셀렉터/기대결과 확인)
   2. 문제 없으면 /qa-run <앱이름> 으로 실행하세요
      (방금 만든 것만 빠르게 보려면 /qa-run-changed <앱이름>)
```

## 규칙
- 비밀번호를 코드/화면에 평문 저장·노출하지 않는다. 로그인은 apps.yaml + `getApp()`.
- 주소는 하드코딩하지 않는다. 상대경로 + config 의 project baseURL.
- 이미 spec 파일이 있으면 덮어쓰기 전 물어본다.
- 지어낸 셀렉터로 채우지 않는다. 근거 없으면 skip + 주석.
