import { PassengerRide, RideStatus } from '@/flows/ride';
import { Screen } from '@/shared/ui/Screen';
import { PATH } from '../paths';

export function RidePage() {
  return (
    <Screen title="이용 상세" backTo={PATH.passengerHome}>
      <RideStatus side="passenger">
        {(ride) => (
          <PassengerRide ride={ride} callPath={PATH.passengerCall} homePath={PATH.passengerHome} />
        )}
      </RideStatus>
    </Screen>
  );
}
