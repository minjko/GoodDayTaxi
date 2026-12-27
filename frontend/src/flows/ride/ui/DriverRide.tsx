import { useState } from 'react';
import { CollectPayment, formatWon } from '@/features/payment';
import { EndTripForm } from '@/features/trip';
import { errorMessage } from '@/shared/api/errorMessage';
import { Actions } from '@/shared/ui/Actions';
import { Button } from '@/shared/ui/Button';
import { Notice } from '@/shared/ui/Notice';
import { RouteInfo } from '@/shared/ui/RouteInfo';
import { StatusHeading } from '@/shared/ui/StatusHeading';
import type { Ride } from '../ride';
import { useCollectPayment, useEndTrip, useLeaveRide, useStartTrip } from '../useRide';
import { WaitingLong } from './WaitingLong';

/** 기사가 보는 운행. 콜을 받은 뒤부터 요금을 받을 때까지다. */
export function DriverRide({ ride, onNextCall }: { ride: Ride; onNextCall: () => void }) {
  const start = useStartTrip();
  const end = useEndTrip();
  const collect = useCollectPayment();
  const leave = useLeaveRide();
  /** 도착했다고 누른 운행. 그때부터 거리와 시간을 묻는다. */
  const [arrivedTripId, setArrivedTripId] = useState<string>();

  switch (ride.phase) {
    case 'preparing':
      return (
        <>
          <StatusHeading title="운행을 준비하고 있어요" />
          <RouteInfo large {...ride.route} />
          <WaitingLong since={ride.since}>
            <Actions>
              <p>준비가 늦어지고 있어요.</p>
              <Button variant="quiet" onClick={leave}>
                콜 목록으로
              </Button>
            </Actions>
          </WaitingLong>
        </>
      );
    case 'ready':
      return (
        <>
          <StatusHeading title="출발지로 가 주세요">승객이 타면 운행을 시작해 주세요.</StatusHeading>
          <RouteInfo large {...ride.route} />
          <Actions>
            <Notice>{errorMessage(start.error)}</Notice>
            <Button large pending={start.isPending} onClick={() => start.mutate(ride.trip.id)}>
              {start.isPending ? '시작하고 있어요' : '운행 시작'}
            </Button>
          </Actions>
        </>
      );
    case 'driving':
      return arrivedTripId === ride.trip.id ? (
        <>
          <StatusHeading title="운행한 내용을 확인해 주세요" />
          <EndTripForm
            pending={end.isPending}
            error={errorMessage(end.error)}
            onSubmit={(report) => end.mutate({ tripId: ride.trip.id, report })}
            onBack={() => setArrivedTripId(undefined)}
          />
        </>
      ) : (
        <>
          <StatusHeading title="운행하고 있어요" />
          <RouteInfo large {...ride.route} />
          <Actions>
            <Button large onClick={() => setArrivedTripId(ride.trip.id)}>
              도착했어요
            </Button>
          </Actions>
        </>
      );
    case 'settling':
      return (
        <>
          <StatusHeading title="요금을 계산하고 있어요" />
          <RouteInfo large {...ride.route} />
        </>
      );
    case 'paying':
      return (
        <>
          <StatusHeading title={`요금은 ${formatWon(ride.payment.amount)}이에요`} />
          <RouteInfo large {...ride.route} />
          <CollectPayment
            // 운행이 바뀌면 고른 방법을 처음부터 다시 묻는다.
            key={ride.payment.id}
            payment={ride.payment}
            pending={collect.isPending}
            error={errorMessage(collect.error)}
            onCollect={(method) => collect.mutate({ payment: ride.payment, method })}
            onNextCall={onNextCall}
          />
        </>
      );
    default:
      return <StatusHeading title="운행 상태를 확인하고 있어요" />;
  }
}
