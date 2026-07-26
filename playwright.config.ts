import { defineConfig } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import * as YAML from 'yaml';

/**
 * 멀티 프로젝트 QA 엔진.
 * registry/apps.yaml 을 단일 소스로 읽어, 앱마다 Playwright "project" 를 자동 생성한다.
 *   - name     : 앱 이름 (--project=<name> 으로 지정 실행)
 *   - testDir  : test/specs/<name>  (앱별 테스트 코드 폴더)
 *   - baseURL  : apps.yaml 의 base_url  (스펙은 상대경로 page.goto('/login') 사용)
 *
 * 실행:
 *   npx playwright test                    → 전 프로젝트
 *   npx playwright test --project=<앱>      → 특정 프로젝트
 *   npx playwright test test/specs/<앱>/x.spec.ts  → 특정 파일(변경분)
 */
function loadApps(): Array<{ name: string; base_url?: string }> {
  const file = path.join(__dirname, 'registry', 'apps.yaml');
  if (!fs.existsSync(file)) return [];
  const doc = YAML.parse(fs.readFileSync(file, 'utf8')) ?? {};
  return Array.isArray(doc.apps) ? doc.apps : [];
}

const apps = loadApps();

// 앱별로 spec 폴더가 실제로 있는 것만 project 로 만든다(빈 폴더면 Playwright 가 에러내지 않게).
const projects = apps
  .filter((a) => a?.name)
  .map((a) => ({
    name: a.name,
    testDir: path.join('test', 'specs', a.name),
    use: { baseURL: a.base_url },
  }));

export default defineConfig({
  fullyParallel: true,
  reporter: [['html', { open: 'never' }]],
  use: {
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  // 앱이 하나도 등록 안 됐을 때를 대비한 기본 testDir
  testDir: projects.length ? undefined : path.join('test', 'specs'),
  projects: projects.length ? projects : undefined,
});
