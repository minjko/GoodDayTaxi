import { CollectPayment, formatWon } from '@/features/payment';
import { EndTripForm } from '@/features/trip';
import { errorMessage } from '@/shared/api/errorMessage';
import { Button } from '@/shared/ui/Button';
import { Notice } from '@/shared/ui/Notice';
import { RouteInfo } from '@/shared/ui/RouteInfo';
import { Stack } from '@/shared/ui/Stack';
import type { Ride } from '../ride';
import { useCollectPayment, useEndTrip, useLeaveRide, useStartTrip } from '../useRide';
import { WaitingLong } from './WaitingLong';

/** 기사가 보는 운행. 콜을 받은 뒤부터 요금을 받을 때까지다. */
export function DriverRide({ ride, onNextCall }: { ride: Ride; onNextCall: () => void }) {
  const start = useStartTrip();
  const end = useEndTrip();
  const collect = useCollectPayment();
  const leave = useLeaveRide();

  switch (ride.phase) {
    case 'preparing':
      return (
        <Stack>
          <h2 role="status">운행을 준비하고 있어요</h2>
          <RouteInfo {...ride.route} />
          <WaitingLong since={ride.since}>
            <p>준비가 늦어지고 있어요.</p>
            <Button variant="quiet" onClick={leave}>
              콜 목록으로
            </Button>
          </WaitingLong>
        </Stack>
      );
    case 'ready':
      return (
        <Stack>
          <h2 role="status">출발지로 가 주세요</h2>
          <RouteInfo {...ride.route} />
          <p>승객이 타면 운행을 시작해 주세요.</p>
          <Notice>{errorMessage(start.error)}</Notice>
          <Button pending={start.isPending} onClick={() => start.mutate(ride.trip.id)}>
            {start.isPending ? '시작하고 있어요' : '운행 시작'}
          </Button>
        </Stack>
      );
    case 'driving':
      return (
        <Stack>
          <h2 role="status">운행하고 있어요</h2>
          <RouteInfo {...ride.route} />
          <p>도착하면 거리와 시간을 적고 운행을 종료해 주세요.</p>
          <EndTripForm
            pending={end.isPending}
            error={errorMessage(end.error)}
            onSubmit={(report) => end.mutate({ tripId: ride.trip.id, report })}
          />
        </Stack>
      );
    case 'settling':
      return (
        <Stack>
          <h2 role="status">요금을 계산하고 있어요</h2>
          <RouteInfo {...ride.route} />
        </Stack>
      );
    case 'paying':
      return (
        <Stack>
          <h2 role="status">요금은 {formatWon(ride.payment.amount)}이에요</h2>
          <RouteInfo {...ride.route} />
          <CollectPayment
            // 운행이 바뀌면 고른 방법을 처음부터 다시 묻는다.
            key={ride.payment.id}
            payment={ride.payment}
            pending={collect.isPending}
            error={errorMessage(collect.error)}
            onCollect={(method) => collect.mutate({ payment: ride.payment, method })}
            onNextCall={onNextCall}
          />
        </Stack>
      );
    default:
      return <p role="status">운행 상태를 확인하고 있어요.</p>;
  }
}
