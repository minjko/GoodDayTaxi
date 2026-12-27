import type { ReactNode } from 'react';
import type { Role } from '@/features/auth';
import { DriverHomePage } from '@/pages/driver/DriverHomePage';
import {
  DriverHistoryPage,
  DriverPastRidePage,
  DriverPaymentsPage,
} from '@/pages/driver/HistoryPages';
import { IncomingCallPage } from '@/pages/driver/IncomingCallPage';
import { DriverEditPage, DriverMePage, VehiclePage } from '@/pages/driver/MePages';
import { LeavePage } from '@/pages/LeavePage';
import { LoginPage } from '@/pages/login/LoginPage';
import { CallPage } from '@/pages/passenger/CallPage';
import {
  PassengerHistoryPage,
  PassengerPastRidePage,
  PassengerPaymentsPage,
} from '@/pages/passenger/HistoryPages';
import { PassengerEditPage, PassengerMePage } from '@/pages/passenger/MePages';
import { PassengerHomePage } from '@/pages/passenger/PassengerHomePage';
import { RidePage } from '@/pages/passenger/RidePage';
import { PATH } from '@/pages/paths';
import { SignupPage } from '@/pages/signup/SignupPage';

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
  { path: PATH.signup, access: 'guest', element: <SignupPage /> },
  {
    path: PATH.passengerHome,
    access: ['PASSENGER'],
    element: <PassengerHomePage />,
  },
  { path: PATH.passengerCall, access: ['PASSENGER'], element: <CallPage /> },
  { path: PATH.passengerRide, access: ['PASSENGER'], element: <RidePage /> },
  {
    path: PATH.passengerHistory,
    access: ['PASSENGER'],
    element: <PassengerHistoryPage />,
  },
  {
    path: PATH.passengerPastRide,
    access: ['PASSENGER'],
    element: <PassengerPastRidePage />,
  },
  {
    path: PATH.passengerPayments,
    access: ['PASSENGER'],
    element: <PassengerPaymentsPage />,
  },
  {
    path: PATH.passengerMe,
    access: ['PASSENGER'],
    element: <PassengerMePage />,
  },
  {
    path: PATH.passengerEdit,
    access: ['PASSENGER'],
    element: <PassengerEditPage />,
  },
  {
    path: PATH.passengerLeave,
    access: ['PASSENGER'],
    element: <LeavePage mePath={PATH.passengerMe} />,
  },
  { path: PATH.driverHome, access: ['DRIVER'], element: <DriverHomePage /> },
  { path: PATH.driverCall, access: ['DRIVER'], element: <IncomingCallPage /> },
  {
    path: PATH.driverHistory,
    access: ['DRIVER'],
    element: <DriverHistoryPage />,
  },
  {
    path: PATH.driverPastRide,
    access: ['DRIVER'],
    element: <DriverPastRidePage />,
  },
  {
    path: PATH.driverPayments,
    access: ['DRIVER'],
    element: <DriverPaymentsPage />,
  },
  { path: PATH.driverMe, access: ['DRIVER'], element: <DriverMePage /> },
  { path: PATH.driverEdit, access: ['DRIVER'], element: <DriverEditPage /> },
  { path: PATH.driverLeave, access: ['DRIVER'], element: <LeavePage mePath={PATH.driverMe} /> },
  { path: PATH.driverVehicle, access: ['DRIVER'], element: <VehiclePage /> },
];
