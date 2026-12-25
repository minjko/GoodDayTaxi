import { z } from 'zod';
import { ApiError, toApiError } from './apiError';

/**
 * 모든 API 요청이 지나는 유일한 곳이다.
 * 토큰 붙이기, 만료 뒤 재발급, 시간 제한, 응답 검사, 오류 변환을 여기서만 한다.
 */

/** 토큰을 주고받는 모양만 정한다. 실제 구현은 app에서 연결한다. */
export interface TokenProvider {
  getAccessToken(): string | null;
  /** 거절된 토큰을 넘기면 새 토큰을 준다. 로그인이 끝났거나 사용자가 바뀌었으면 null이다. */
  renewAccessToken(rejected: string): Promise<string | null>;
}

export interface ApiClientOptions {
  baseUrl: string;
  /** 없으면 로그인 전에 쓰는 요청이다. */
  tokens?: TokenProvider;
  timeoutMs?: number;
}

export interface RequestOptions<T> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** 같은 결제를 두 번 처리하지 않도록 서버가 구별하는 값. 같은 시도를 다시 보낼 때는 같은 값을 쓴다. */
  idempotencyKey?: string;
  /** 서버가 { success, data }로 감싸지 않고 답하는 요청에만 'bare'를 쓴다. */
  envelope?: 'standard' | 'bare';
  /** 서버 응답의 data 모양. 다르면 화면에 넘기지 않고 오류로 처리한다. */
  schema: z.ZodType<T>;
}

export interface ApiClient {
  request<T>(path: `/api/v1/${string}`, options: RequestOptions<T>): Promise<T>;
}

const envelope = z.object({ success: z.boolean(), data: z.unknown() });

export function createApiClient({
  baseUrl,
  tokens,
  timeoutMs = 10_000,
}: ApiClientOptions): ApiClient {
  async function send(
    path: string,
    options: RequestOptions<unknown>,
    token: string | null,
  ): Promise<{ status: number; ok: boolean; body: unknown }> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';
    if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey;
    if (token) headers.Authorization = `Bearer ${token}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(`${baseUrl}${path}`, {
        method: options.method ?? 'GET',
        headers,
        body: options.body === undefined ? null : JSON.stringify(options.body),
        signal: controller.signal,
        cache: 'no-store',
        // 다른 주소로 넘어가면서 토큰이나 비밀번호가 새는 일을 막는다.
        redirect: 'error',
      });
      const text = await response.text();
      return { status: response.status, ok: response.ok, body: parseJson(text) };
    } catch {
      throw new ApiError(controller.signal.aborted ? 'timeout' : 'network');
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    async request<T>(path: `/api/v1/${string}`, options: RequestOptions<T>): Promise<T> {
      const token = tokens?.getAccessToken() ?? null;
      let response = await send(path, options, token);

      // 게이트웨이가 처리 전에 거절한 요청이므로 한 번 다시 보내도 두 번 처리되지 않는다.
      if (response.status === 401 && tokens && token) {
        const renewed = await tokens.renewAccessToken(token);
        if (renewed) response = await send(path, options, renewed);
      }

      if (!response.ok) throw toApiError(response.status, response.body);

      const data = options.schema.safeParse(unwrap(response, options.envelope));
      if (!data.success) throw new ApiError('contract', { status: response.status });
      return data.data;
    },
  };
}

function unwrap(
  { status, body }: { status: number; body: unknown },
  kind: RequestOptions<unknown>['envelope'] = 'standard',
): unknown {
  // 204는 요청은 맞지만 줄 데이터가 없다는 뜻이다.
  if (status === 204) return null;
  if (kind === 'bare') return body;
  const wrapped = envelope.safeParse(body);
  if (!wrapped.success) throw new ApiError('contract', { status });
  if (!wrapped.data.success) throw toApiError(400, body);
  return wrapped.data.data;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}
