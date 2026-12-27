/** 빌드 결과에 새면 안 되는 것이 없는지, 보안 설정이 들어갔는지 확인한다. */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { findSecrets } from './secret-patterns.mjs';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const problems = [];

/** 여러 주소를 한꺼번에 여는 별표는 결제 회사 도메인에만 쓴다. */
const WILDCARD_ALLOWED = 'https://*.tosspayments.com';

const list = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name));

const html = readFileSync(path.join(dist, 'index.html'), 'utf8');
const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
if (!csp) problems.push('index.html에 CSP가 없다.');
else if (/unsafe-|\*/.test(csp.replaceAll(WILDCARD_ALLOWED, ''))) problems.push(`CSP가 너무 넓다: ${csp}`);
if (/<script(?![^>]*\bsrc=)[^>]*>/.test(html)) problems.push('index.html에 인라인 스크립트가 있다.');

const binary = /\.(woff2?|png|jpg|webp|ico)$/;
const settings = ['.env.example', '.env.gateway', '.env.web', 'index.html', 'vite.config.ts', 'csp.ts'];
const sources = [
  ...list(dist),
  ...list(path.join(root, 'src')),
  ...settings.map((file) => path.join(root, file)),
];
for (const file of sources) {
  const name = path.relative(root, file);
  if (file.endsWith('.map')) problems.push(`${name}: 소스맵이 공개된다.`);
  if (binary.test(file)) continue;
  for (const found of findSecrets(readFileSync(file, 'utf8'))) problems.push(`${name}: ${found}`);
}

if (problems.length > 0) {
  console.error(['빌드 결과 검사 실패', ...problems].join('\n- '));
  process.exit(1);
}
console.log(`빌드 결과 검사 통과 (${sources.length}개 파일)`);
