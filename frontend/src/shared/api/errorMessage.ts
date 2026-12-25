import { ApiError } from './apiError';

/** 오류가 없으면 undefined를 준다. 예상하지 못한 오류의 내용은 화면에 보여 주지 않는다. */
export function errorMessage(error: unknown): string | undefined {
  if (!error) return undefined;
  return error instanceof ApiError ? error.message : new ApiError('server').message;
}
