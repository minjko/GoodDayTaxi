import type { ReactNode } from 'react';
import type { Role } from '@/features/auth';
import { DriverHomePage } from '@/pages/driver/DriverHomePage';
import { IncomingCallPage } from '@/pages/driver/IncomingCallPage';
import { LoginPage } from '@/pages/login/LoginPage';
import { CallPage } from '@/pages/passenger/CallPage';
import { PassengerHomePage } from '@/pages/passenger/PassengerHomePage';
import { RidePage } from '@/pages/passenger/RidePage';
import { PATH } from '@/pages/paths';

export const HOME_PATH: Record<Role, string> = {
  PASSENGER: PATH.passengerHome,
  DRIVER: PATH.driverHome,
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
  { path: PATH.login, access: 'guest', element: <LoginPage /> },
  { path: PATH.passengerHome, access: ['PASSENGER'], element: <PassengerHomePage /> },
  { path: PATH.passengerCall, access: ['PASSENGER'], element: <CallPage /> },
  { path: PATH.passengerRide, access: ['PASSENGER'], element: <RidePage /> },
  { path: PATH.driverHome, access: ['DRIVER'], element: <DriverHomePage /> },
  { path: PATH.driverCall, access: ['DRIVER'], element: <IncomingCallPage /> },
];
