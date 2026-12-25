import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { layersRule } from './eslint/layers.js';

const BROWSER_ONLY = ['window', 'document', 'sessionStorage', 'navigator', 'location', 'history'];
const NEVER = [
  { name: 'localStorage', message: '탭을 닫아도 남는다. shared/platform의 보관소를 쓴다.' },
  { name: 'eval', message: '글자를 코드로 실행하지 않는다.' },
];
const FETCH = { name: 'fetch', message: '모든 요청은 shared/api/client.ts를 거친다.' };
const viaPlatform = BROWSER_ONLY.map((name) => ({
  name,
  message: '브라우저 기능은 shared/platform을 거친다.',
}));

const DANGEROUS_SYNTAX = [
  {
    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
    message: '서버나 사용자가 준 글자가 코드로 실행될 수 있다.',
  },
  {
    selector: "MemberExpression[property.name=/^(innerHTML|outerHTML|insertAdjacentHTML|srcdoc)$/]",
    message: '서버나 사용자가 준 글자가 코드로 실행될 수 있다.',
  },
  {
    selector: 'Literal[value=/^(https?|wss?):\\u002F\\u002F/], TemplateElement[value.raw=/^(https?|wss?):\\u002F\\u002F/]',
    message: '서버 주소는 설정값으로만 정한다.',
  },
];
const ENV_SYNTAX = {
  selector: "MemberExpression[object.type='MetaProperty'][property.name='env']",
  message: '설정값은 shared/config에서만 읽는다.',
};

export default defineConfig(
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      tseslint.configs.strictTypeChecked,
      reactHooks.configs.flat.recommended,
      jsxA11y.flatConfigs.strict,
    ],
    plugins: { local: { rules: { layers: layersRule } } },
    languageOptions: {
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      'local/layers': 'error',
      'no-console': 'error',
      'no-restricted-globals': ['error', ...NEVER, FETCH, ...viaPlatform],
      'no-restricted-syntax': ['error', ...DANGEROUS_SYNTAX, ENV_SYNTAX],
      // 화살표 함수 하나짜리 이벤트 처리에서 자주 걸리고 얻는 것이 적다.
      '@typescript-eslint/no-confusing-void-expression': 'off',
      // 우리 부품의 role은 로그인 역할이다. HTML 요소만 검사한다.
      'jsx-a11y/aria-role': ['error', { ignoreNonDOM: true }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  {
    files: ['src/shared/platform/**'],
    rules: { 'no-restricted-globals': ['error', ...NEVER, FETCH] },
  },
  {
    files: ['src/app/main.tsx'],
    rules: {
      'no-restricted-globals': [
        'error',
        ...NEVER,
        FETCH,
        ...viaPlatform.filter(({ name }) => name !== 'document'),
      ],
    },
  },
  {
    files: ['src/shared/api/client.ts'],
    rules: { 'no-restricted-globals': ['error', ...NEVER, ...viaPlatform] },
  },
  {
    files: ['src/shared/config/index.ts'],
    rules: { 'no-restricted-syntax': ['error', ...DANGEROUS_SYNTAX] },
  },
  {
    files: ['src/**/*.test.{ts,tsx}', 'src/test/**'],
    rules: { 'no-restricted-globals': 'off', 'no-restricted-syntax': 'off' },
  },
  {
    files: ['*.ts'],
    extends: [tseslint.configs.strict],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.{js,mjs}'],
    languageOptions: { globals: globals.node },
  },
);
