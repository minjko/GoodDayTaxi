import { describe, expect, it } from 'vitest';
import type { Dispatch } from '@/features/dispatch';
import type { Payment } from '@/features/payment';
import type { Trip } from '@/features/trip';
import { driverRide, passengerRide, type Ride } from './ride';

const at = (minute: number) => new Date(Date.UTC(2026, 11, 25, 9, minute));
const NOW = at(30);
const NONE: Ride = { phase: 'none' };
const place = { pickup: '홍대입구역', destination: '합정역' };

const call = (stage: Dispatch['stage'], minute = 20, id = 'd1'): Dispatch => ({
  ...place,
  id,
  stage,
  requestedAt: at(minute),
});
const trip = (stage: Trip['stage'], minute = 21, id = 't1'): Trip => ({
  ...place,
  id,
  stage,
  startedAt: at(minute),
  endedAt: stage === 'ended' ? at(minute + 5) : null,
  driverId: 'driver',
  distanceKm: 0,
});
const bill = (stage: Payment['stage']): Payment => ({
  id: 'p1',
  tripId: 't1',
  amount: 7940,
  stage,
  method: 'card',
  isInProgress: false,
  lastTryFailed: false,
  paidAt: null,
});

describe('승객의 단계', () => {
  it.each<[string, Dispatch | null, Trip | null, Payment | null, Ride['phase']]>([
    ['아무것도 없음', null, null, null, 'none'],
    ['기사를 찾는 중', call('searching'), null, null, 'searching'],
    ['수락했지만 운행이 아직 없음', call('accepted'), null, null, 'preparing'],
    ['수락했고 지난 운행만 보임', call('accepted'), trip('ended', 5), bill('paid'), 'preparing'],
    ['운행이 먼저 보임', call('accepted'), trip('ready'), null, 'ready'],
    ['운행 중', call('handedOver'), trip('driving'), null, 'driving'],
    [
      '중복 호출이 있어도 진행 중인 운행이 우선',
      call('searching', 25),
      trip('driving'),
      null,
      'driving',
    ],
    ['운행이 끝났고 결제가 아직 없음', call('handedOver'), trip('ended'), null, 'settling'],
    [
      '배차 갱신이 늦어도 끝난 운행을 따라감',
      call('accepted'),
      trip('ended'),
      bill('unpaid'),
      'paying',
    ],
    ['결제 완료', call('handedOver'), trip('ended'), bill('paid'), 'completed'],
    ['환불한 결제', call('handedOver'), trip('ended'), bill('refunded'), 'none'],
    ['승객이 취소', call('canceled'), null, null, 'canceled'],
    [
      '취소했지만 지난 요금을 내지 않음',
      call('canceled'),
      trip('ended', 5),
      bill('unpaid'),
      'paying',
    ],
    ['취소했고 지난 요금은 냄', call('canceled'), trip('ended', 5), bill('paid'), 'canceled'],
    ['운행이 취소됨', call('handedOver'), trip('canceled'), null, 'canceled'],
    ['운행이 있어야 하는데 없음', call('handedOver'), null, null, 'unknown'],
    ['모르는 배차 상태', call('unknown'), null, null, 'unknown'],
    ['모르는 결제 상태', call('handedOver'), trip('ended'), bill('unknown'), 'unknown'],
  ])('%s', (_, dispatch, latest, payment, phase) => {
    expect(passengerRide({ dispatch, trip: latest, payment }, NONE, NOW).phase).toBe(phase);
  });

  it('기다리던 호출이 목록에서 사라지면 시간이 지난 것으로 보고, 다시 물어도 유지한다', () => {
    const none = { trip: null, payment: null };
    const waiting = passengerRide({ dispatch: call('searching'), ...none }, NONE, NOW);
    const gone = passengerRide({ dispatch: call('canceled', 3, 'd0'), ...none }, waiting, NOW);
    expect(gone.phase).toBe('timedOut');
    expect(passengerRide({ dispatch: null, ...none }, gone, NOW).phase).toBe('timedOut');
    const again = passengerRide({ dispatch: call('searching', 29, 'd2'), ...none }, gone, NOW);
    expect(again.phase).toBe('searching');
  });

  it('운행 중에도 그 운행을 부른 시각을 알려 준다', () => {
    const inRide = (minute: number) =>
      passengerRide(
        {
          dispatch: call('handedOver', minute),
          trip: trip('driving'),
          payment: null,
        },
        NONE,
        NOW,
      );
    expect(inRide(20)).toMatchObject({ requestedAt: at(20) });
    // 운행보다 늦게 부른 호출은 그 운행의 호출이 아니다.
    expect(inRide(25)).toMatchObject({ requestedAt: null });
  });

  it('결제가 끝내 만들어지지 않은 지난 운행에 갇히지 않는다', () => {
    const old = {
      dispatch: call('handedOver', 1),
      trip: trip('ended', 2),
      payment: null,
    };
    expect(passengerRide(old, NONE, NOW).phase).toBe('none');
  });
});

describe('기사의 단계', () => {
  const preparing: Ride = {
    phase: 'preparing',
    dispatchId: 'd1',
    route: place,
    since: at(20),
    afterTripId: 't0',
  };

  it('수락한 뒤 새 운행이 보일 때까지 준비 중이다', () => {
    const before = { trip: trip('ended', 5, 't0'), payment: bill('paid') };
    expect(driverRide(before, preparing, NOW)).toBe(preparing);
    expect(driverRide({ trip: trip('ready'), payment: null }, preparing, NOW).phase).toBe('ready');
  });

  it('첫 운행이면 비교할 운행이 없어도 준비 중이다', () => {
    const first: Ride = { ...preparing, afterTripId: null };
    expect(driverRide({ trip: null, payment: null }, first, NOW).phase).toBe('preparing');
  });
});
