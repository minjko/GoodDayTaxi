import { vi } from 'vitest';

export interface SentRequest {
  method: string;
  path: string;
  headers: Record<string, string>;
  body: unknown;
}
type Reply = { status: number; body: unknown } | Error;
type Handler = (request: SentRequest) => Reply | Promise<Reply>;

export const ok = (data: unknown): Reply => ({ status: 200, body: { success: true, data } });
export const fail = (status: number, body: unknown): Reply => ({ status, body });

/** 백엔드와 같은 모양으로 답하는 가짜 서버. 보낸 요청을 모두 기록한다. */
export function fakeServer(handler: Handler): SentRequest[] {
  const sent: SentRequest[] = [];
  vi.stubGlobal('fetch', async (path: string, init: RequestInit) => {
    const request: SentRequest = {
      method: init.method ?? 'GET',
      path,
      headers: init.headers as Record<string, string>,
      body: typeof init.body === 'string' ? JSON.parse(init.body) : null,
    };
    sent.push(request);
    const reply = await handler(request);
    if (reply instanceof Error) throw reply;
    // 204는 본문을 가질 수 없다.
    const text = reply.status === 204 ? null : JSON.stringify(reply.body);
    return new Response(text, { status: reply.status });
  });
  return sent;
}
