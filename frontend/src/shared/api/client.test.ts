import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { fail, fakeServer, ok } from '@/test/fakeServer';
import { createApiClient } from './client';

const schema = z.object({ id: z.string() });
const client = createApiClient({ baseUrl: '' });
const get = () => client.request('/api/v1/trips/1', { schema });

describe('응답 변환', () => {
  it('data만 꺼내고 약속에 없는 값은 버린다', async () => {
    fakeServer(() => ok({ id: 'a', extra: 1 }));
    await expect(get()).resolves.toEqual({ id: 'a' });
  });

  it.each([
    ['대부분의 서비스', { code: 'T1', message: '이미 끝난 운행입니다' }],
    ['배차와 결제', { success: false, data: { code: 'T1', message: '이미 끝난 운행입니다' } }],
    ['게이트웨이', { error: 'T1', message: '이미 끝난 운행입니다' }],
  ])('%s의 오류를 같은 모양으로 바꾼다', async (_, body) => {
    fakeServer(() => fail(409, body));
    await expect(get()).rejects.toMatchObject({
      kind: 'rejected',
      status: 409,
      code: 'T1',
      message: '이미 끝난 운행입니다',
    });
  });

  it('서버 내부 오류의 문구는 보여 주지 않는다', async () => {
    fakeServer(() => fail(500, { code: 'E', message: 'SQL syntax error' }));
    const error = await get().catch((e: unknown) => e);
    expect(error).toMatchObject({ kind: 'server' });
    expect((error as Error).message).not.toContain('SQL');
  });

  it('JSON이 아닌 오류와 모양이 다른 응답도 처리한다', async () => {
    fakeServer(() => fail(502, null));
    await expect(get()).rejects.toMatchObject({ kind: 'server' });
    fakeServer(() => ok({ id: 1 }));
    await expect(get()).rejects.toMatchObject({ kind: 'contract' });
  });

  it('서버에 닿지 못한 것과 늦은 것을 구별한다', async () => {
    fakeServer(() => new TypeError('Failed to fetch'));
    await expect(get()).rejects.toMatchObject({ kind: 'network' });

    vi.stubGlobal(
      'fetch',
      (_: string, { signal }: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );
    const slow = createApiClient({ baseUrl: '', timeoutMs: 5 });
    await expect(slow.request('/api/v1/trips/1', { schema })).rejects.toMatchObject({
      kind: 'timeout',
    });
  });
});

describe('토큰', () => {
  it('401이면 새 토큰으로 한 번만 다시 보낸다', async () => {
    const sent = fakeServer(() => fail(401, { error: 'EXPIRED' }));
    const tokens = {
      getAccessToken: () => 'old',
      renewAccessToken: vi.fn(() => Promise.resolve('new')),
    };
    const api = createApiClient({ baseUrl: '', tokens });

    await expect(api.request('/api/v1/trips/1', { schema })).rejects.toMatchObject({
      kind: 'unauthorized',
    });
    expect(sent.map(({ headers }) => headers.Authorization)).toEqual(['Bearer old', 'Bearer new']);
    expect(tokens.renewAccessToken).toHaveBeenCalledExactlyOnceWith('old');
  });

  it('사용자 정보 헤더를 보내지 않는다', async () => {
    const sent = fakeServer(() => ok({ id: 'a' }));
    await client.request('/api/v1/trips', { method: 'POST', body: { a: 1 }, schema });
    expect(Object.keys(sent[0]?.headers ?? {}).sort()).toEqual(['Accept', 'Content-Type']);
  });
});
