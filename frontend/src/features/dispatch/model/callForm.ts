import type { CallRequest } from './dispatch';

export type CallFieldErrors = Partial<Record<keyof CallRequest, string>>;

export function validateCall({ pickup, destination }: CallRequest): CallFieldErrors {
  const errors: CallFieldErrors = {};
  if (!pickup.trim()) errors.pickup = '출발지를 입력해 주세요.';
  if (!destination.trim()) errors.destination = '도착지를 입력해 주세요.';
  else if (pickup.trim() === destination.trim())
    errors.destination = '출발지와 다른 곳을 입력해 주세요.';
  return errors;
}
