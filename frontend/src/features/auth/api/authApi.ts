import { z } from 'zod';
import type { ApiClient } from '@/shared/api/client';
import { roleSchema, type TokenPair, type User } from '../model/user';

const tokenResponse = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});
const loginResponse = tokenResponse.extend({ userUuid: z.string().min(1), role: z.string() });

export interface Credentials {
  email: string;
  password: string;
}

/** user가 null이면 이 앱에서 쓸 수 없는 역할이다. */
export interface LoginResult {
  user: User | null;
  tokens: TokenPair;
}

export interface AuthApi {
  login(credentials: Credentials): Promise<LoginResult>;
  refresh(refreshToken: string): Promise<TokenPair>;
}

/** 서버 응답을 화면용 모델로 바꾸는 곳이다. userUuid 같은 서버의 이름은 밖으로 나가지 않는다. */
export function createAuthApi(client: ApiClient): AuthApi {
  return {
    async login({ email, password }) {
      const data = await client.request('/api/v1/auth/login', {
        method: 'POST',
        body: { email, password },
        schema: loginResponse,
      });
      const role = roleSchema.safeParse(data.role);
      return {
        user: role.success ? { id: data.userUuid, role: role.data } : null,
        tokens: { accessToken: data.accessToken, refreshToken: data.refreshToken },
      };
    },
    refresh: (refreshToken) =>
      client.request('/api/v1/auth/refresh-token', {
        method: 'POST',
        body: { refreshToken },
        schema: tokenResponse,
      }),
  };
}
