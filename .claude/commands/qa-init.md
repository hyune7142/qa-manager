---
description: QA 매니저 초기 설정 — Playwright MCP 등록, 브라우저 설치, 폴더 준비
allowed-tools: Bash(*), Read(*), Write(*), Edit(*)
---

# QA 매니저 초기 설정

너는 지금 **비개발자 사용자**를 위해 QA 매니저 초기 설정을 수행한다.
사용자는 터미널/명령어를 모른다. 모든 안내는 쉬운 한국어로, 겁주지 말고 친절하게.

아래 단계를 **순서대로** 실행한다. 각 단계 결과를 짧게 사용자에게 보고한다.

## 1단계: 환경 확인
```
node -v && npx -v
```
- 둘 다 나오면 통과.
- `node`가 없다면: 여기서 멈추고, "Node.js가 필요합니다. https://nodejs.org 에서 LTS 버전 설치 후 다시 `/qa-init` 해주세요"라고 안내하고 종료.

## 2단계: Playwright MCP 등록
프로젝트 범위(.mcp.json)에 Playwright MCP를 등록한다.
```
claude mcp add playwright -s project -- npx @playwright/mcp@latest
```
- 이미 등록돼 있다는 메시지가 나오면 정상, 넘어간다.
- 성공하면 프로젝트 루트에 `.mcp.json`이 생기거나 갱신된다. Read로 내용 확인해서 `playwright` 항목이 있는지 검증.

## 3단계: 테스트 실행 패키지 설치
생성될 테스트코드(.spec.ts) 실행과 apps.yaml 파싱에 필요한 패키지를 설치한다.
`package.json`이 없으면 먼저 만든다.
```
[ -f package.json ] || npm init -y
npm install -D @playwright/test
npm install yaml
```
- `yaml` 은 `playwright.config.ts` 와 테스트가 registry/apps.yaml 을 읽는 데 쓰인다.

## 4단계: 브라우저 설치
Playwright가 쓸 크롬 브라우저 바이너리를 설치한다. (시간 좀 걸림 — 사용자에게 "브라우저 설치 중, 1~2분 걸릴 수 있어요" 안내)
```
npx playwright install chromium
```

## 5단계: Playwright 설정 확인
`playwright.config.ts` 는 저장소에 **이미 포함**돼 있다(멀티 프로젝트 엔진 — registry/apps.yaml 을 읽어 앱마다 project 자동 생성, 실패한 케이스만 스크린샷/영상).
- 파일이 있으면 그대로 둔다. **없을 때만** 저장소 원본과 동일하게 복원한다.
- 함께 쓰는 공용 리더 `test/lib/registry.ts` 도 있어야 한다(없으면 복원).

## 6단계: 폴더 준비
없으면 만든다:
```
mkdir -p registry test/scenarios test/specs test/reports test/lib
```

## 7단계: 앱 목록 템플릿 생성
`registry/apps.yaml`은 저장소에 기본 템플릿으로 이미 들어 있다.
- 파일이 **없을 때만** 아래 템플릿을 만든다. 이미 있으면 건드리지 않는다.

```yaml
# QA 대상 앱 목록. 여기에 테스트할 사이트를 추가하세요.
# name: 프로젝트 별칭 (한글/영문 자유)
# base_url: 접속 주소 (staging 또는 dev 환경 권장)
# login: 로그인 필요하면 작성 (없으면 login 블록 통째로 지워도 됨)
apps:
  - name: 예시프로젝트
    base_url: https://staging.example.com
    login:
      url: /login
      id: your-id
      pw: your-password
```

## 8단계: 앱 목록 "수정 무시" 처리 (중요 — 로그인 정보 보호)
`registry/apps.yaml`은 git에 템플릿으로 올라가 있으므로, 사용자가 실제 아이디/비밀번호로 수정해도
그 수정분이 커밋/푸시되지 않도록 skip-worktree 로 지정한다. (git 저장소일 때만)
```
git rev-parse --is-inside-work-tree >/dev/null 2>&1 && git update-index --skip-worktree registry/apps.yaml
```
- git 저장소가 아니면 조용히 건너뛴다.
- 이 처리를 하면 이후 apps.yaml 편집은 `git status` 에도 안 뜨고 푸시도 안 된다.

## 9단계: 완료 안내 (중요)
아래 형식으로 크게, 명확하게 안내한다:

```
✅ QA 매니저 설정 완료!

⚠️ 딱 한 번만 해주세요:
   클로드코드 창을 껐다가 다시 켜주세요.
   (Playwright 브라우저 기능을 켜기 위한 마지막 단계입니다)

다시 켠 뒤:
   1. registry/apps.yaml 파일에 테스트할 사이트 주소를 적어주세요
   2. /qa-check 를 입력해서 준비됐는지 확인하세요
```

## 규칙
- 각 명령 실패 시 멈추고, 무엇이 안 됐는지 쉬운 말로 설명 + 어떻게 하면 되는지 알려준다.
- 절대 사용자에게 복잡한 로그 원문을 그대로 쏟지 않는다. 핵심만 요약.
- 이미 완료된 단계는 건너뛰고 "이미 돼있어요"라고만 말한다.
