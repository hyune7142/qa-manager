---
description: QA 대상 프로젝트(앱)를 등록한다 — registry/apps.yaml 에 추가 + 폴더 생성
allowed-tools: Bash(*), Read(*), Write(*), Edit(*)
argument-hint: "[이름] [주소] (예: /qa-add 결제서비스 https://staging.pay.com)"
---

# 프로젝트 등록

여러 프로젝트를 이 허브에서 관리한다. 이 커맨드로 QA 대상 앱을 하나 추가한다.

## 입력
- `$ARGUMENTS` 에서 이름/주소를 파싱. 빠진 값은 사용자에게 물어본다:
  - **이름**: 프로젝트 별칭(한글/영문). 폴더명·`--project` 이름으로 쓰이므로 공백은 피하도록 안내.
  - **주소(base_url)**: staging/dev 환경 권장.
  - **로그인 필요?**: 필요하면 로그인 경로(기본 `/login`), 아이디, 비밀번호를 받는다. (비밀번호는 화면에 다시 출력하지 않는다)

## 1. 중복 확인
`registry/apps.yaml` 을 읽어 같은 `name` 이 이미 있으면: "이미 등록된 이름이에요. 덮어쓸까요, 다른 이름으로 할까요?" 물어본다.

## 2. apps.yaml 에 추가
`apps:` 리스트에 항목을 추가한다. (기존 항목 보존)
```yaml
  - name: <이름>
    base_url: <주소>
    login:            # 로그인 불필요하면 이 블록 생략
      url: /login
      id: <아이디>
      pw: <비밀번호>
```

## 3. 폴더 생성
```
mkdir -p "test/scenarios/<이름>" "test/specs/<이름>"
```

## 4. skip-worktree 재적용 (로그인 정보 보호)
apps.yaml 을 수정했으므로, git 저장소면 수정분이 안 올라가게 유지한다.
```
git rev-parse --is-inside-work-tree >/dev/null 2>&1 && git update-index --skip-worktree registry/apps.yaml
```

## 5. 마무리 안내
```
✅ 프로젝트 등록 완료 — <이름>  (<주소>)

등록된 프로젝트: N개

다음:
   /qa-scenario <이름>   ← 이 프로젝트 시나리오 초안 만들기
   /qa-list             ← 등록된 프로젝트 전체 보기
```

## 규칙
- 비밀번호는 apps.yaml 에만 저장하고 화면 출력 금지.
- 이름에 공백/슬래시 들어가면 폴더 문제가 생기니 하이픈/언더스코어 권장.
- 여러 개를 한 번에 등록하고 싶다는 요청이면, 하나씩 순서대로 물어보며 추가한다.
