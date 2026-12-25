/** 화면 주소는 여기서만 정한다. 접근 역할은 app/routes.tsx의 표가 정한다. */
export const PATH = {
  login: '/login',
  passengerHome: '/passenger',
  passengerCall: '/passenger/call',
  passengerRide: '/passenger/ride',
  driverHome: '/driver',
  driverCall: '/driver/calls/:callId',
} as const;

export const driverCallPath = (callId: string) =>
  PATH.driverCall.replace(':callId', encodeURIComponent(callId));
