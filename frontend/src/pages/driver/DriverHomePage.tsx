import { useState } from 'react';
import { DriverRide, IncomingCalls, isLive, RideStatus, useRide } from '@/flows/ride';
import { Screen } from '@/shared/ui/Screen';
import { StatusHeading } from '@/shared/ui/StatusHeading';
import { driverCallPath } from '../paths';
import { DriverShell } from './DriverShell';
import { useMe } from './useMe';

/** 운행이 있으면 운행만 크게 보여 주고, 없으면 콜을 기다리는 홈을 보여 준다. */
export function DriverHomePage() {
  const { data: ride } = useRide('driver');
  const { data: me } = useMe();
  /** 승객이 앱에서 결제하는 동안 다음 콜을 받으려고 넘긴 운행 */
  const [skippedTripId, setSkippedTripId] = useState<string>();

  const isSkipped = ride?.phase === 'paying' && ride.trip.id === skippedTripId;
  if (ride && isLive(ride) && !isSkipped)
    return (
      <Screen wide>
        <RideStatus side="driver">
          {(current) => (
            <DriverRide
              ride={current}
              onNextCall={() => current.phase === 'paying' && setSkippedTripId(current.trip.id)}
            />
          )}
        </RideStatus>
      </Screen>
    );

  return (
    <DriverShell>
      <RideStatus side="driver">
        {() =>
          // 정보를 불러오지 못했을 때는 콜을 놓치지 않도록 받는 중으로 본다.
          me?.isOnline === false ? (
            <StatusHeading title="지금은 쉬고 있어요">
              콜을 받으려면 콜 받기를 눌러 주세요.
            </StatusHeading>
          ) : (
            <IncomingCalls linkTo={({ id }) => driverCallPath(id)} />
          )
        }
      </RideStatus>
    </DriverShell>
  );
}
