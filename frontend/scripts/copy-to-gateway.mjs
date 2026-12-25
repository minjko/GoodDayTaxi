/** 빌드 결과를 게이트웨이에 복사한다. 레포를 나누면 이 파일을 지운다. */
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const staticDir = path.resolve(root, '../gateway/src/main/resources/static');
const target = path.join(staticDir, 'app');

if (!existsSync(staticDir)) throw new Error(`게이트웨이 폴더가 없다: ${staticDir}`);
if (!readFileSync(path.join(dist, 'index.html'), 'utf8').includes('src="/app/')) {
  throw new Error('게이트웨이용 빌드가 아니다. npm run deploy:gateway로 실행한다.');
}

// 이전 빌드의 파일이 남지 않도록 비우고 복사한다. 이 폴더에는 빌드 결과만 둔다.
rmSync(target, { recursive: true, force: true });
cpSync(dist, target, { recursive: true });
console.log(`복사 완료: ${path.relative(root, target)}`);
