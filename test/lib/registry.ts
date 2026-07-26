import * as fs from 'fs';
import * as path from 'path';
import * as YAML from 'yaml';

/** registry/apps.yaml 의 앱 한 개 항목 */
export interface AppLogin {
  url?: string;
  id?: string;
  pw?: string;
}
export interface AppEntry {
  name: string;
  base_url?: string;
  login?: AppLogin;
}

/** apps.yaml 전체 앱 목록 */
export function listApps(): AppEntry[] {
  const file = path.join(process.cwd(), 'registry', 'apps.yaml');
  if (!fs.existsSync(file)) return [];
  const doc = YAML.parse(fs.readFileSync(file, 'utf8')) ?? {};
  return Array.isArray(doc.apps) ? doc.apps : [];
}

/** 이름으로 앱 하나 조회 (없으면 에러) */
export function getApp(name: string): AppEntry {
  const app = listApps().find((a) => a.name === name);
  if (!app) throw new Error(`registry/apps.yaml 에 앱이 없습니다: ${name}`);
  return app;
}
