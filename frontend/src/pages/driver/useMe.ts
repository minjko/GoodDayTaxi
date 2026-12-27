import { useDriver } from '@/features/account';
import { useSessionState } from '@/features/auth';

/** 로그인한 기사의 번호. 기사 화면은 로그인한 뒤에만 열린다. */
export function useMyId(): string {
  const state = useSessionState();
  return state.status === 'signedIn' ? state.user.id : '';
}

/** 로그인한 기사 자신의 이름, 차량, 콜을 받는지 여부 */
export const useMe = () => useDriver(useMyId());
