/** 화면 주소는 여기서만 정한다. 접근 역할은 app/routes.tsx의 표가 정한다. */
export const PATH = {
  login: '/login',
  signup: '/signup',
  passengerHome: '/passenger',
  passengerCall: '/passenger/call',
  passengerRide: '/passenger/ride',
  passengerHistory: '/passenger/history',
  passengerPastRide: '/passenger/history/:tripId',
  passengerPayments: '/passenger/payments',
  passengerMe: '/passenger/me',
  passengerEdit: '/passenger/me/edit',
  passengerLeave: '/passenger/me/leave',
  driverHome: '/driver',
  driverCall: '/driver/calls/:callId',
  driverHistory: '/driver/history',
  driverPastRide: '/driver/history/:tripId',
  driverPayments: '/driver/payments',
  driverMe: '/driver/me',
  driverEdit: '/driver/me/edit',
  driverLeave: '/driver/me/leave',
  driverVehicle: '/driver/me/vehicle',
} as const;

export const driverCallPath = (callId: string) =>
  PATH.driverCall.replace(':callId', encodeURIComponent(callId));
export const passengerPastRidePath = (tripId: string) =>
  PATH.passengerPastRide.replace(':tripId', encodeURIComponent(tripId));
export const driverPastRidePath = (tripId: string) =>
  PATH.driverPastRide.replace(':tripId', encodeURIComponent(tripId));
