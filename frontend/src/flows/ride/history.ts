import type { Payment } from '@/features/payment';
import type { Trip } from '@/features/trip';
import type { RideApis } from './loadRide';

/** 끝났거나 취소된 운행과 그 결제 */
export interface PastRide {
  trip: Trip;
  payment: Payment | null;
}

export interface HistoryPage {
  rides: PastRide[];
  nextPage: number | null;
}

/**
 * 운행과 결제는 다른 서비스에 있고, 결제를 여러 건 한꺼번에 묻는 요청이 없어 한 건씩 묻는다.
 * 한 쪽이 열 건이라 요청도 열 번을 넘지 않는다. 묶어서 묻는 요청이 생기면 이 파일만 바꾼다.
 */
export async function loadHistory(
  { trip, payment }: RideApis,
  side: 'passenger' | 'driver',
  page: number,
): Promise<HistoryPage> {
  const { trips, hasNext } = await (side === 'passenger'
    ? trip.passengerPage(page)
    : trip.driverPage(page));
  const past = trips.filter(({ stage }) => stage === 'ended' || stage === 'canceled');
  return {
    rides: await Promise.all(past.map((item) => withPayment(payment, item))),
    nextPage: hasNext ? page + 1 : null,
  };
}

export async function loadPastRide(apis: RideApis, tripId: string): Promise<PastRide> {
  return withPayment(apis.payment, await apis.trip.byId(tripId));
}

async function withPayment(api: RideApis['payment'], trip: Trip): Promise<PastRide> {
  return {
    trip,
    payment: trip.stage === 'ended' ? await api.ofTrip(trip.id) : null,
  };
}
