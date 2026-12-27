import type { Dispatch } from '@/features/dispatch';
import type { Payment } from '@/features/payment';
import type { Trip } from '@/features/trip';

/**
 * 호출, 운행, 결제는 서버에서 따로 움직인다. 이 파일은 셋을 합쳐 "지금 어느 단계인가" 하나로 정한다.
 * 화면과 서버 요청을 모르는 순수한 계산이라 표로 시험할 수 있다. 화면은 여기서 정한 단계만 보고 그린다.
 */

export interface Route {
  pickup: string;
  destination: string;
}

export type Ride =
  | { phase: 'none' }
  | { phase: 'searching'; dispatchId: string; route: Route; requestedAt: Date }
  | {
      phase: 'preparing';
      route: Route;
      since: Date;
      dispatchId: string;
      afterTripId: string | null;
    }
  | {
      phase: 'ready' | 'driving' | 'settling';
      route: Route;
      trip: Trip;
      requestedAt: Date | null;
    }
  | {
      phase: 'paying' | 'completed';
      route: Route;
      trip: Trip;
      payment: Payment;
    }
  | { phase: 'canceled'; route: Route }
  | { phase: 'timedOut'; dispatchId: string; route: Route; requestedAt: Date }
  | { phase: 'unknown' };

export type RidePhase = Ride['phase'];

/** 아직 끝나지 않아 계속 지켜봐야 하는 단계 */
const LIVE: readonly RidePhase[] = [
  'searching',
  'preparing',
  'ready',
  'driving',
  'settling',
  'paying',
  'unknown',
];
export const isLive = (ride: Ride) => LIVE.includes(ride.phase);

/** 이 시간이 지나도 결제가 없으면 결제할 것이 없는 지난 운행으로 본다. */
const SETTLING_LIMIT_MS = 10 * 60 * 1000;

const routeOf = ({ pickup, destination }: Route): Route => ({
  pickup,
  destination,
});

/** 운행에는 호출 번호가 없다. 호출한 뒤에 만들어진 운행이면 그 호출의 운행으로 본다. */
const isTripOf = (trip: Trip, dispatch: Dispatch) => trip.startedAt >= dispatch.requestedAt;

function rideOfTrip(
  trip: Trip,
  payment: Payment | null,
  now: Date,
  dispatch: Dispatch | null = null,
): Ride {
  const route = routeOf(trip);
  const requestedAt = dispatch && isTripOf(trip, dispatch) ? dispatch.requestedAt : null;
  switch (trip.stage) {
    case 'ready':
    case 'driving':
      return { phase: trip.stage, route, trip, requestedAt };
    case 'canceled':
      return { phase: 'canceled', route };
    case 'unknown':
      return { phase: 'unknown' };
    case 'ended': {
      if (!payment) {
        const age = now.getTime() - (trip.endedAt ?? trip.startedAt).getTime();
        return age < SETTLING_LIMIT_MS
          ? { phase: 'settling', route, trip, requestedAt }
          : { phase: 'none' };
      }
      switch (payment.stage) {
        case 'unpaid':
          return { phase: 'paying', route, trip, payment };
        case 'paid':
          return { phase: 'completed', route, trip, payment };
        case 'refunded':
        case 'canceled':
          return { phase: 'none' };
        case 'unknown':
          return { phase: 'unknown' };
      }
    }
  }
}

export interface Snapshot {
  trip: Trip | null;
  payment: Payment | null;
}

export function passengerRide(
  { dispatch, trip, payment }: Snapshot & { dispatch: Dispatch | null },
  previous: Ride,
  now: Date,
): Ride {
  // 진행 중인 운행이 있으면 호출이 어떤 상태든 운행이 우선이다.
  if (trip?.stage === 'ready' || trip?.stage === 'driving')
    return rideOfTrip(trip, payment, now, dispatch);

  // 서버는 시간이 지나 끝난 호출을 목록에서 뺀다. 기다리던 호출이 사라졌으면 그 뜻이다.
  if (previous.phase === 'searching' || previous.phase === 'timedOut') {
    const isGone = !dispatch || dispatch.requestedAt < previous.requestedAt;
    if (isGone) return { ...previous, phase: 'timedOut' };
  }

  const unpaid = trip ? rideOfTrip(trip, payment, now, dispatch) : null;
  if (!dispatch) return unpaid ?? { phase: 'none' };

  const isTripOfCall = trip !== null && isTripOf(trip, dispatch);
  const route = routeOf(dispatch);
  switch (dispatch.stage) {
    case 'searching':
      return {
        phase: 'searching',
        dispatchId: dispatch.id,
        route,
        requestedAt: dispatch.requestedAt,
      };
    case 'accepted':
      if (isTripOfCall && unpaid) return unpaid;
      return {
        phase: 'preparing',
        dispatchId: dispatch.id,
        route,
        since: previous.phase === 'preparing' ? previous.since : now,
        afterTripId: trip?.id ?? null,
      };
    case 'canceled':
      // 취소한 호출보다 아직 내지 않은 지난 요금이 먼저다.
      if (unpaid && (isTripOfCall || isLive(unpaid))) return unpaid;
      return { phase: 'canceled', route };
    case 'handedOver':
      return isTripOfCall && unpaid ? unpaid : { phase: 'unknown' };
    case 'unknown':
      return { phase: 'unknown' };
  }
}

export function driverRide({ trip, payment }: Snapshot, previous: Ride, now: Date): Ride {
  // 수락한 콜의 운행은 몇 초 뒤에 만들어진다. 새 운행이 보일 때까지 준비 중으로 둔다.
  if (previous.phase === 'preparing' && previous.afterTripId === (trip?.id ?? null))
    return previous;
  if (!trip) return { phase: 'none' };
  return rideOfTrip(trip, payment, now);
}
