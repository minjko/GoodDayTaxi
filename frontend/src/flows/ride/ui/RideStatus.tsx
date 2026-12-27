import type { ReactNode } from 'react';
import { Loadable } from '@/shared/ui/Loadable';
import type { Ride } from '../ride';
import { useRide } from '../useRide';

/** 현재 단계를 불러와 children에 넘긴다. */
export function RideStatus({
  side,
  children,
}: {
  side: 'passenger' | 'driver';
  children: (ride: Ride) => ReactNode;
}) {
  return <Loadable query={useRide(side)}>{children}</Loadable>;
}
