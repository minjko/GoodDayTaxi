import { fail, fakeServer, ok, type SentRequest } from './fakeServer';

/**
 * 호출, 운행, 결제가 실제 서버처럼 이어지는 가짜 백엔드. 응답 모양은 실제 서버의 응답을 옮겼다.
 * 운행과 결제가 몇 초 늦게 만들어지는 것도 따라 한다.
 */
export interface FakeRideBackend {
  sent(method: string, path: RegExp): SentRequest[];
  /** 다음 POST는 처리하지만 답이 돌아오지 않는다. */
  loseNextReply(): void;
  goOffline(): void;
}

const DELAY_MS = 4000;
const localTime = (ms = Date.now()) => new Date(ms + 9 * 3600_000).toISOString().slice(0, -1);
const lost = () => new TypeError('Failed to fetch');

export function fakeRideBackend(): FakeRideBackend {
  const address = { pickupAddress: '', destinationAddress: '' };
  const profile = {
    name: '김서연',
    email: 'a@b.c',
    phoneNumber: '010-0000-0000',
  };
  const driver = {
    name: '김민수',
    vehicle_number: '12가3456',
    vehicle_type: '쏘나타',
    vehicle_color: '흰색',
    online_status: 'ONLINE',
  };
  let dispatch: Record<string, unknown> | null = null;
  let trip: Record<string, unknown> | null = null;
  let payment: Record<string, unknown> | null = null;
  let tripDue = Infinity;
  let paymentDue = Infinity;
  let losesReply = false;
  let isOffline = false;

  function catchUp() {
    if (Date.now() >= tripDue) {
      tripDue = Infinity;
      trip = {
        ...address,
        tripId: 't1',
        status: 'READY',
        startTime: localTime(),
        endTime: localTime(),
        driverId: 'u',
        totalDistance: 0,
      };
      if (dispatch) dispatch.dispatchStatus = 'TRIP_READY';
    }
    if (Date.now() >= paymentDue) {
      paymentDue = Infinity;
      payment = {
        paymentId: 'p1',
        tripId: 't1',
        amount: 7940,
        status: 'PENDING',
        method: 'CARD',
        approvedAt: null,
      };
    }
  }

  function answer({ method, path, body }: SentRequest) {
    const input = body as Record<string, string>;
    const route = `${method} ${path.replace('/api/v1', '').split('?')[0] ?? ''}`;
    const isActive = trip?.status === 'READY' || trip?.status === 'STARTED';
    switch (route) {
      case 'POST /auth/login':
        return ok({
          accessToken: 'a',
          refreshToken: 'r',
          userUuid: 'u',
          role: input.email,
          email: 'a@b.c',
        });
      case 'GET /users/me':
        return ok(profile);
      case 'PATCH /users/me':
        Object.assign(profile, input);
        return ok({});
      case 'GET /drivers/u':
        return ok(driver);
      case 'PATCH /drivers/me/status':
        driver.online_status = input.online_status ?? '';
        return ok({});
      case 'POST /dispatches':
        address.pickupAddress = input.pickupAddress ?? '';
        address.destinationAddress = input.destinationAddress ?? '';
        dispatch = {
          ...address,
          dispatchId: 'd1',
          dispatchStatus: 'ASSIGNING',
          requestCreatedAt: localTime(),
        };
        return ok(dispatch);
      case 'GET /dispatches':
        return ok(dispatch ? [dispatch] : []);
      case 'PATCH /dispatches/d1/cancel':
        if (dispatch) dispatch.dispatchStatus = 'CANCELED';
        return ok({});
      case 'GET /dispatches/driver/pending':
        return ok(dispatch?.dispatchStatus === 'ASSIGNING' ? [dispatch, dispatch] : []);
      case 'PATCH /dispatches/driver/d1/accept':
        if (dispatch) dispatch.dispatchStatus = 'TRIP_REQUEST';
        tripDue = Date.now() + DELAY_MS;
        return ok({});
      // 실제 서버도 거절한 콜을 대기 목록에 그대로 둔다.
      case 'PATCH /dispatches/driver/d1/reject':
        return ok({});
      case 'GET /trips/passengers/active':
        return isActive ? ok(trip) : { status: 204, body: null };
      case 'GET /trips/t1':
        return ok(trip);
      case 'GET /trips':
      case 'GET /trips/passengers':
      case 'GET /trips/drivers':
        return ok({ trips: trip ? [trip] : [], totalCount: trip ? 1 : 0 });
      case 'PUT /trips/t1/start':
        if (trip) trip.status = 'STARTED';
        return ok({});
      case 'PUT /trips/t1/end':
        if (trip)
          trip = {
            ...trip,
            status: 'ENDED',
            endTime: localTime(),
            totalDistance: input.totalDistance,
          };
        paymentDue = Date.now() + DELAY_MS;
        return ok({});
      case 'GET /payments/trip/t1/payment':
        return payment ? ok(payment) : fail(404, { success: false, data: { code: 'PAY024' } });
      case 'PUT /payments/method':
        if (payment) payment = { ...payment, method: input.method, status: 'PENDING' };
        return ok({});
      case 'PUT /payments/driver/p1/confirm':
      case 'POST /payments/tosspay/confirm':
        if (payment)
          payment = {
            ...payment,
            status: 'COMPLETED',
            approvedAt: localTime(),
          };
        return ok({});
      case 'GET /payments/tosspay/ready':
        if (payment) payment.status = 'IN_PROCESS';
        return {
          status: 200,
          body: {
            checkoutUrl: '/old/checkout.html?orderId=order-t1&customerKey=customer-u&amount=7940',
          },
        };
      default:
        throw new Error(`가짜 백엔드에 없는 요청: ${route}`);
    }
  }

  const requests = fakeServer((request) => {
    if (isOffline) return lost();
    catchUp();
    const reply = answer(request);
    if (losesReply && request.method === 'POST') {
      losesReply = false;
      return lost();
    }
    return reply;
  });

  return {
    sent: (method, path) => requests.filter((r) => r.method === method && path.test(r.path)),
    loseNextReply: () => {
      losesReply = true;
    },
    goOffline: () => {
      isOffline = true;
    },
  };
}
