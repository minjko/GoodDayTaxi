import type { ReactNode } from 'react';
import type { Role } from '@/features/auth';
import { HomePage } from '@/pages/home/HomePage';
import { LoginPage } from '@/pages/login/LoginPage';

export const LOGIN_PATH = '/login';

export const HOME_PATH: Record<Role, string> = {
  PASSENGER: '/passenger',
  DRIVER: '/driver',
};

export interface AppRoute {
  path: string;
  /** guest는 로그인 전에만 보는 화면이다. 그 외에는 볼 수 있는 역할을 모두 적는다. */
  access: 'guest' | readonly [Role, ...Role[]];
  element: ReactNode;
}

/**
 * 화면별 접근 역할을 정하는 유일한 표다. access를 빠뜨리면 빌드 검사에서 실패한다.
 * 화면을 가리는 것은 편의를 위한 것이고, 실제 권한 확인은 서버가 한다.
 */
export const routes: readonly AppRoute[] = [
  { path: LOGIN_PATH, access: 'guest', element: <LoginPage /> },
  { path: HOME_PATH.PASSENGER, access: ['PASSENGER'], element: <HomePage role="PASSENGER" /> },
  { path: HOME_PATH.DRIVER, access: ['DRIVER'], element: <HomePage role="DRIVER" /> },
];
