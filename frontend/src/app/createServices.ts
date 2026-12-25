import { createAuthApi, createSession, type Session } from '@/features/auth';
import { createApiClient, type ApiClient } from '@/shared/api/client';
import { createTabStore } from '@/shared/platform/textStore';

export interface Services {
  session: Session;
  /** 로그인이 필요한 모든 요청에 쓴다. */
  api: ApiClient;
}

/**
 * 부품을 연결하는 유일한 곳이다. 백엔드의 스프링 설정 클래스와 같은 역할을 한다.
 * 로그인과 재발급에는 토큰을 붙이지 않는 클라이언트를 써서 재발급이 재발급을 부르는 일을 막는다.
 */
export function createServices(baseUrl: string): Services {
  const publicApi = createApiClient({ baseUrl });
  const session = createSession(createAuthApi(publicApi), createTabStore('gooddaytaxi.session'));
  return { session, api: createApiClient({ baseUrl, tokens: session }) };
}
