import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/apiError';
import type { TextStore } from '@/shared/platform/textStore';
import type { AuthApi } from './api/authApi';
import type { Role, TokenPair } from './model/user';
import { createSession } from './session';

function memoryStore(initial: string | null = null): TextStore {
  let value = initial;
  return { read: () => value, write: (next) => (value = next), clear: () => (value = null) };
}
const pair = (n: number): TokenPair => ({ accessToken: `a${n}`, refreshToken: `r${n}` });
const user = (id: string, role: Role = 'PASSENGER') => ({ id, role });
const credentials = { email: 'a@b.c', password: 'secret-pw' };
const stored = JSON.stringify({ refreshToken: 'r0', user: user('u1') });

const login = vi.fn<AuthApi['login']>();
const refresh = vi.fn<AuthApi['refresh']>();
const api: AuthApi = { login, refresh };

beforeEach(() => {
  login.mockReset().mockResolvedValue({ user: user('u1'), tokens: pair(1) });
  refresh.mockReset().mockResolvedValue(pair(2));
});

/** 원하는 때에 끝낼 수 있는 재발급 요청 */
function pendingRefresh() {
  const { promise, resolve, reject } = Promise.withResolvers<TokenPair>();
  refresh.mockReturnValueOnce(promise);
  return { resolve, reject };
}

describe('로그인', () => {
  it('리프레시 토큰만 저장하고 액세스 토큰, 이메일, 비밀번호는 저장하지 않는다', async () => {
    const store = memoryStore();
    const session = createSession(api, store);
    await expect(session.login(credentials)).resolves.toBe('ok');

    expect(session.getState()).toEqual({ status: 'signedIn', user: user('u1') });
    expect(session.getAccessToken()).toBe('a1');
    expect(JSON.parse(store.read() ?? '')).toEqual({ refreshToken: 'r1', user: user('u1') });
  });

  it('쓸 수 없는 역할이면 토큰을 남기지 않는다', async () => {
    login.mockResolvedValue({ user: null, tokens: pair(1) });
    const store = memoryStore();
    const session = createSession(api, store);
    await expect(session.login(credentials)).resolves.toBe('unsupportedRole');
    expect(session.getAccessToken()).toBeNull();
    expect(store.read()).toBeNull();
  });
});

describe('새로고침', () => {
  it('저장된 로그인을 되살린다', async () => {
    const session = createSession(api, memoryStore(stored));
    await session.restore();
    expect(refresh).toHaveBeenCalledExactlyOnceWith('r0');
    expect(session.getState()).toMatchObject({ status: 'signedIn' });
  });

  it('서버에 닿지 못하면 로그인을 지우지 않고 다시 시도할 수 있다', async () => {
    refresh.mockRejectedValueOnce(new ApiError('network'));
    const store = memoryStore(stored);
    const session = createSession(api, store);
    await session.restore();
    expect(session.getState()).toEqual({ status: 'unreachable' });
    expect(store.read()).toBe(stored);

    await session.restore();
    expect(session.getState()).toMatchObject({ status: 'signedIn' });
  });

  it('서버가 거절하면 만료로 보고 지운다', async () => {
    refresh.mockRejectedValueOnce(new ApiError('unauthorized', { status: 401 }));
    const store = memoryStore(stored);
    const session = createSession(api, store);
    await session.restore();
    expect(session.getState()).toEqual({ status: 'guest', expired: true });
    expect(store.read()).toBeNull();
  });

  it.each(['깨진 값', '{"refreshToken":"r0","user":{"id":"u1","role":"ADMIN"}}'])(
    '알 수 없는 저장값은 버린다: %s',
    async (value) => {
      const store = memoryStore(value);
      const session = createSession(api, store);
      await session.restore();
      expect(session.getState()).toEqual({ status: 'guest', expired: false });
      expect(store.read()).toBeNull();
    },
  );
});

describe('재발급', () => {
  it('동시에 만료된 요청이 여러 개여도 한 번만 보낸다', async () => {
    const session = createSession(api, memoryStore());
    await session.login(credentials);
    const tokens = await Promise.all([
      session.renewAccessToken('a1'),
      session.renewAccessToken('a1'),
    ]);
    expect(tokens).toEqual(['a2', 'a2']);
    // 재발급이 끝난 뒤 늦게 거절된 요청도 새 토큰을 그대로 받는다.
    await expect(session.renewAccessToken('a1')).resolves.toBe('a2');
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('실패한 뒤에도 다시 재발급할 수 있다', async () => {
    const session = createSession(api, memoryStore());
    await session.login(credentials);
    refresh.mockRejectedValueOnce(new ApiError('timeout'));
    await expect(session.renewAccessToken('a1')).rejects.toMatchObject({ kind: 'timeout' });
    await expect(session.renewAccessToken('a1')).resolves.toBe('a2');
  });

  it('로그아웃한 뒤 도착한 토큰은 버린다', async () => {
    const store = memoryStore();
    const session = createSession(api, store);
    await session.login(credentials);
    const late = pendingRefresh();
    const renewal = session.renewAccessToken('a1');
    session.logout();
    late.resolve(pair(9));

    await expect(renewal).resolves.toBeNull();
    expect(session.getState()).toEqual({ status: 'guest', expired: false });
    expect(session.getAccessToken()).toBeNull();
    expect(store.read()).toBeNull();
  });

  it('이전 사용자의 요청에 새 사용자의 토큰을 주지 않는다', async () => {
    const session = createSession(api, memoryStore());
    await session.login(credentials);
    login.mockResolvedValue({ user: user('u2', 'DRIVER'), tokens: pair(5) });
    await session.login(credentials);
    await expect(session.renewAccessToken('a1')).resolves.toBeNull();
    expect(refresh).not.toHaveBeenCalled();
  });
});
