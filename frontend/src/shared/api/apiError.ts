import { z } from 'zod';

export type ApiErrorKind =
  | 'network' // 서버에 닿지 못함
  | 'timeout' // 정한 시간 안에 응답이 없음
  | 'unauthorized' // 로그인이 필요하거나 만료됨
  | 'rejected' // 서버가 요청을 거절함
  | 'server' // 서버 내부 오류
  | 'contract'; // 응답 모양이 약속과 다름

const FALLBACK: Record<ApiErrorKind, string> = {
  network: '인터넷 연결을 확인하고 다시 시도해 주세요.',
  timeout: '응답이 늦어지고 있어요. 잠시 후 다시 시도해 주세요.',
  unauthorized: '로그인이 필요해요.',
  rejected: '요청을 처리하지 못했어요. 입력한 내용을 확인해 주세요.',
  server: '일시적인 문제가 생겼어요. 잠시 후 다시 시도해 주세요.',
  contract: '일시적인 문제가 생겼어요. 잠시 후 다시 시도해 주세요.',
};

/** 화면이 받는 오류는 이 한 가지 모양뿐이다. */
export class ApiError extends Error {
  override readonly name = 'ApiError';
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  readonly code: string | null;

  constructor(
    kind: ApiErrorKind,
    details: { status?: number; code?: string | undefined; message?: string | undefined } = {},
  ) {
    super(details.message ?? FALLBACK[kind]);
    this.kind = kind;
    this.status = details.status ?? null;
    this.code = details.code ?? null;
  }
}

/**
 * 서버의 오류 응답은 세 가지 모양이다.
 * 1. { code, message }                     대부분의 서비스
 * 2. { success: false, data: {code, message} }  배차, 결제의 일부
 * 3. { error, message }                    게이트웨이
 */
const plain = z.object({
  code: z.string().optional(),
  error: z.string().optional(),
  message: z.string().optional(),
});
const wrapped = z.object({ data: plain });

export function toApiError(status: number, body: unknown): ApiError {
  const inner = wrapped.safeParse(body);
  const outer = plain.safeParse(body);
  const found = inner.success ? inner.data.data : outer.success ? outer.data : {};
  const code = found.code ?? found.error;

  if (status === 401) return new ApiError('unauthorized', { status, code });
  // 서버 내부 오류의 문구는 사용자에게 보여 주지 않는다.
  if (status >= 500) return new ApiError('server', { status, code });
  return new ApiError('rejected', { status, code, message: found.message });
}
