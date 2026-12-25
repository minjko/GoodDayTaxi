import { ApiError } from '@/shared/api/apiError';

export interface LoginFields {
  email: string;
  password: string;
}
export type LoginFieldErrors = Partial<Record<keyof LoginFields, string>>;

/** 비밀번호 규칙은 알려 주지 않는다. 로그인에서는 맞는지 틀리는지만 중요하다. */
export function validateLogin({ email, password }: LoginFields): LoginFieldErrors {
  const errors: LoginFieldErrors = {};
  if (!email.trim()) errors.email = '이메일을 입력해 주세요.';
  else if (!/^[^\s@]+@[^\s@]+$/.test(email.trim()))
    errors.email = '이메일 주소를 다시 확인해 주세요.';
  if (!password) errors.password = '비밀번호를 입력해 주세요.';
  return errors;
}

/** 이메일과 비밀번호 중 무엇이 틀렸는지 구별해 주지 않는다. 가입한 이메일을 알아내는 데 쓰일 수 있다. */
export function loginErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return new ApiError('server').message;
  const isWrongInput = error.kind === 'unauthorized' || error.status === 400;
  return isWrongInput ? '이메일 또는 비밀번호가 올바르지 않아요.' : error.message;
}
