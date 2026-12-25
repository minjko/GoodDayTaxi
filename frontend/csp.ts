import type { Plugin } from 'vite';

/**
 * 브라우저가 불러올 수 있는 주소를 정하는 유일한 곳이다.
 * 외부 주소는 여기서 하나씩 허용한다. 지금은 토스 결제창뿐이다.
 */
const TOSS = {
  /** 우리 화면 안에서 실행되므로 한 주소만 허용한다. */
  script: 'https://js.tosspayments.com',
  /** 시험용과 실제 결제가 서로 다른 주소를 쓴다. 토스 도메인 안으로만 연결하게 한다. */
  others: 'https://*.tosspayments.com',
};

export function buildCsp(apiBaseUrl: string): string {
  const api = apiBaseUrl ? ` ${new URL(apiBaseUrl).origin}` : '';
  return [
    "default-src 'none'",
    `script-src 'self' ${TOSS.script}`,
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self'",
    `connect-src 'self'${api} ${TOSS.others}`,
    `frame-src ${TOSS.others}`,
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
