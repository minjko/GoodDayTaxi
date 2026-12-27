import type { DispatchApi } from '@/features/dispatch';
import type { PaymentApi } from '@/features/payment';
import type { Trip, TripApi } from '@/features/trip';
import { driverRide, passengerRide, type Ride } from './ride';

export interface RideApis {
  dispatch: DispatchApi;
  trip: TripApi;
  payment: PaymentApi;
}

/**
 * 서버에 묻는 순서가 중요하다. 호출, 운행, 결제 순으로 진행되므로 앞 단계부터 물어야
 * 묻는 사이에 상태가 바뀌어도 단계를 건너뛰어 보지 않는다. 필요 없는 요청은 보내지 않는다.
 */
export async function loadPassengerRide(apis: RideApis, previous: Ride): Promise<Ride> {
  const [dispatch = null] = await apis.dispatch.mine();
  const active = await apis.trip.passengerActive();
  const isSearching = dispatch?.stage === 'searching';
  const trip = active ?? (isSearching ? null : await apis.trip.passengerLatest());
  return passengerRide(
    { dispatch, trip, payment: await paymentOf(apis, trip) },
    previous,
    new Date(),
  );
}

export async function loadDriverRide(apis: RideApis, previous: Ride): Promise<Ride> {
  const trip = await apis.trip.driverLatest();
  return driverRide({ trip, payment: await paymentOf(apis, trip) }, previous, new Date());
}

async function paymentOf(apis: RideApis, trip: Trip | null) {
  return trip?.stage === 'ended' ? apis.payment.ofTrip(trip.id) : null;
}
