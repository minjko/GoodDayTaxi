import { describe, expect, it } from 'vitest';
import { parseConfig } from '.';

describe('설정값', () => {
  it('비우면 같은 도메인과 hash 주소를 쓴다', () => {
    expect(parseConfig({ BASE_URL: '/' })).toEqual({
      apiBaseUrl: '',
      routerMode: 'hash',
      basePath: '/',
    });
  });

  it.each(['http://api.example.com', 'https://api.example.com/v1', 'api.example.com'])(
    '안전하지 않거나 잘못된 주소는 거절한다: %s',
    (value) => {
      expect(() => parseConfig({ VITE_API_BASE_URL: value, BASE_URL: '/' })).toThrow();
    },
  );
});
