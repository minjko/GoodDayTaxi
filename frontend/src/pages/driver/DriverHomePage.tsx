import { useState } from 'react';
import { DriverRide, IncomingCalls, isLive, RideStatus } from '@/flows/ride';
import { Screen } from '@/shared/ui/Screen';
import { LogoutButton } from '../LogoutButton';
import { driverCallPath } from '../paths';

/** 운행이 있으면 운행을, 없으면 들어온 콜을 보여 준다. */
export function DriverHomePage() {
  /** 승객이 앱에서 결제하는 동안 다음 콜을 받으려고 넘긴 운행 */
  const [skippedTripId, setSkippedTripId] = useState<string>();
  return (
    <Screen title="기사 홈">
      <RideStatus side="driver">
        {(ride) => {
          const isSkipped = ride.phase === 'paying' && ride.trip.id === skippedTripId;
          return isLive(ride) && !isSkipped ? (
            <DriverRide
              ride={ride}
              onNextCall={() => ride.phase === 'paying' && setSkippedTripId(ride.trip.id)}
            />
          ) : (
            <IncomingCalls linkTo={({ id }) => driverCallPath(id)} />
          );
        }}
      </RideStatus>
      <LogoutButton />
    </Screen>
  );
}
