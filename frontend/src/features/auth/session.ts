import { z } from 'zod';
import { ApiError } from '@/shared/api/apiError';
import type { TokenProvider } from '@/shared/api/client';
import type { TextStore } from '@/shared/platform/textStore';
import type { AuthApi, Credentials } from './api/authApi';
import { userSchema, type TokenPair, type User } from './model/user';

/**
 * 로그인 토큰을 보관하고 지우는 유일한 곳이다.
 * 액세스 토큰은 메모리에만, 리프레시 토큰은 새로고침을 견디도록 탭 보관소에 둔다.
 * 백엔드가 HttpOnly 쿠키를 지원하면 이 파일만 바꾼다.
 */

export type SessionState =
  | { status: 'restoring' }
  | { status: 'unreachable' } // 저장된 로그인은 있지만 서버에 닿지 못함
  | { status: 'guest'; expired: boolean }
  | { status: 'signedIn'; user: User };

export type LoginOutcome = 'ok' | 'unsupportedRole';

export interface Session extends TokenProvider {
  getState: () => SessionState;
  subscribe: (listener: () => void) => () => void;
  /** 앱을 열거나 새로고침했을 때 저장된 로그인을 되살린다. */
  restore(): Promise<void>;
  login(credentials: Credentials): Promise<LoginOutcome>;
  logout(): void;
}

const storedSchema = z.object({ refreshToken: z.string().min(1), user: userSchema });
type Stored = z.infer<typeof storedSchema>;

export function createSession(api: AuthApi, store: TextStore): Session {
  let state: SessionState = { status: 'restoring' };
  let saved: Stored | null = readStored(store);
  let accessToken: string | null = null;
  /** 지금 로그인한 동안 받은 액세스 토큰. 이전 사용자의 요청을 구별한다. */
  let issued = new Set<string>();
  /** 로그인이나 로그아웃 때마다 늘어난다. 늦게 도착한 재발급 결과를 버리는 데 쓴다. */
  let generation = 0;
  let renewing: Promise<string | null> | null = null;
  const listeners = new Set<() => void>();

  function setState(next: SessionState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  function startOver() {
    generation += 1;
    accessToken = null;
    issued = new Set();
    renewing = null;
  }

  function accept(user: User, tokens: TokenPair) {
    saved = { refreshToken: tokens.refreshToken, user };
    store.write(JSON.stringify(saved));
    accessToken = tokens.accessToken;
    issued.add(tokens.accessToken);
  }

  function end(expired: boolean) {
    startOver();
    saved = null;
    store.clear();
    setState({ status: 'guest', expired });
  }

  async function requestRenewal({ refreshToken, user }: Stored): Promise<string | null> {
    const startedAt = generation;
    try {
      const tokens = await api.refresh(refreshToken);
      if (startedAt !== generation) return null;
      accept(user, tokens);
      return tokens.accessToken;
    } catch (error) {
      if (startedAt !== generation) return null;
      if (isRefused(error)) {
        end(true);
        return null;
      }
      // 서버에 닿지 못한 것뿐이면 로그인을 유지한다.
      throw error;
    }
  }

  /** 여러 요청이 동시에 만료돼도 재발급은 한 번만 보낸다. */
  function renew(): Promise<string | null> {
    if (renewing) return renewing;
    if (!saved) return Promise.resolve(null);

    const current = requestRenewal(saved);
    renewing = current;
    const release = () => {
      if (renewing === current) renewing = null;
    };
    current.then(release, release);
    return current;
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getAccessToken: () => accessToken,
    renewAccessToken(rejected) {
      if (!issued.has(rejected)) return Promise.resolve(null);
      if (accessToken && accessToken !== rejected) return Promise.resolve(accessToken);
      return renew();
    },
    async restore() {
      if (!saved) {
        setState({ status: 'guest', expired: false });
        return;
      }
      const { user } = saved;
      setState({ status: 'restoring' });
      try {
        if (await renew()) setState({ status: 'signedIn', user });
      } catch {
        setState({ status: 'unreachable' });
      }
    },
    async login(credentials) {
      const { user, tokens } = await api.login(credentials);
      if (!user) return 'unsupportedRole';
      startOver();
      accept(user, tokens);
      setState({ status: 'signedIn', user });
      return 'ok';
    },
    logout: () => end(false),
  };
}

function isRefused(error: unknown): boolean {
  return error instanceof ApiError && (error.kind === 'unauthorized' || error.kind === 'rejected');
}

function readStored(store: TextStore): Stored | null {
  const text = store.read();
  if (text === null) return null;
  try {
    return storedSchema.parse(JSON.parse(text));
  } catch {
    store.clear();
    return null;
  }
}
