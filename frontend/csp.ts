import type { Plugin } from 'vite';

/**
 * 브라우저가 불러올 수 있는 주소를 정하는 유일한 곳이다.
 * 외부 스크립트를 추가할 때는 여기서 주소를 하나씩 허용한다. 예: 토스 결제창
 */
export function buildCsp(apiBaseUrl: string): string {
  const api = apiBaseUrl ? ` ${new URL(apiBaseUrl).origin}` : '';
  return [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self'",
    `connect-src 'self'${api}`,
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}

/** 개발 서버는 인라인 스크립트가 필요하므로 빌드 결과에만 넣는다. */
export function cspPlugin(apiBaseUrl: string): Plugin {
  return {
    name: 'gooddaytaxi-csp',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: buildCsp(apiBaseUrl) },
        injectTo: 'head-prepend',
      },
    ],
  };
}
