// @vitest-environment node
import { ESLint } from 'eslint';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { findSecrets } from '../scripts/secret-patterns.mjs';

const root = path.resolve(import.meta.dirname, '..');
const eslint = new ESLint({ cwd: root });

/** 이미 있는 파일의 자리에 나쁜 코드를 넣었다고 가정하고 검사한다. 파일은 바꾸지 않는다. */
async function violations(file, code) {
  const [result] = await eslint.lintText(code, { filePath: path.join(root, file) });
  return result.messages.map(({ ruleId }) => ruleId);
}
const API = 'src/features/auth/api/authApi.ts';
const PAGE = 'src/pages/login/LoginPage.tsx';

describe('검사 규칙이 실제로 막는다', () => {
  it.each([
    ['브라우저 저장소 직접 사용', API, 'sessionStorage.clear();', 'no-restricted-globals'],
    ['client.ts를 거치지 않은 요청', PAGE, "void fetch('/x');", 'no-restricted-globals'],
    ['남는 저장소', 'src/shared/platform/textStore.ts', 'localStorage.clear();', 'no-restricted-globals'],
    ['HTML 직접 삽입', PAGE, "export const a = <p dangerouslySetInnerHTML={{ __html: '' }} />;", 'no-restricted-syntax'],
    ['서버 주소 직접 입력', PAGE, "export const a = 'https://example.com';", 'no-restricted-syntax'],
    ['설정값 직접 읽기', PAGE, 'export const a: unknown = import.meta.env.MODE;', 'no-restricted-syntax'],
    ['아래에서 위로 부르기', 'src/shared/api/client.ts', "export * from '@/features/auth';", 'local/layers'],
    ['상대 경로로 위를 부르기', API, "export * from '../../../app/routes';", 'local/layers'],
    ['기능끼리 부르기', API, "export * from '@/features/trip';", 'local/layers'],
    ['기능의 안쪽 부르기', PAGE, "export * from '@/features/auth/session';", 'local/layers'],
    ['src 바깥 부르기', PAGE, "export * from '../../../csp';", 'local/layers'],
    ['화면에서 테스트 도구 부르기', PAGE, "export * from '@/test/fakeServer';", 'local/layers'],
    ['설명 없는 그림', PAGE, 'export const a = <img src="/a.png" />;', 'jsx-a11y/alt-text'],
  ])('%s', async (_, file, code, rule) => {
    expect(await violations(file, code)).toContain(rule);
  }, 30_000);
});

it('비밀 값의 종류만 알리고 값은 내보내지 않는다', () => {
  const fake = ['test', 'sk', 'abcdefghijkl1234'].join('_');
  const found = findSecrets(`const key = "${fake}"`);
  expect(found).toEqual(['토스 시크릿 키로 보이는 값이 있다.']);
  expect(findSecrets('const key = "test_ck_public"')).toEqual([]);
});
