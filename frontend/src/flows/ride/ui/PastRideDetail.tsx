import { DriverSummary } from '@/features/account';
import { CollectPayment, formatWon, METHOD_LABEL, STAGE_LABEL } from '@/features/payment';
import { errorMessage } from '@/shared/api/errorMessage';
import { formatDay, formatTime } from '@/shared/format/date';
import { Actions } from '@/shared/ui/Actions';
import { Card } from '@/shared/ui/Card';
import { InfoList } from '@/shared/ui/InfoList';
import { Loadable } from '@/shared/ui/Loadable';
import { RouteInfo } from '@/shared/ui/RouteInfo';
import { useCollectPayment, usePastRide } from '../useRide';
import { PayFare } from './AppPayment';

interface PastRideDetailProps {
  side: 'passenger' | 'driver';
  tripId: string;
}

/** 지난 운행 한 건. 요금을 아직 받지 못했으면 여기서 마무리한다. */
export function PastRideDetail({ side, tripId }: PastRideDetailProps) {
  const collect = useCollectPayment();
  return (
    <Loadable query={usePastRide(tripId)}>
      {({ trip, payment }) => {
        const isUnpaid = payment?.stage === 'unpaid';
        return (
          <>
            <h1>{formatDay(trip.startedAt)} 운행</h1>
            <Card>
              <RouteInfo {...trip} />
            </Card>
            <InfoList
              items={{
                상태:
                  trip.stage === 'canceled' ? '운행 취소' : payment && STAGE_LABEL[payment.stage],
                '배정된 시각': formatTime(trip.startedAt),
                '도착한 시각': trip.endedAt && formatTime(trip.endedAt),
                '이동 거리': trip.stage === 'ended' ? `${trip.distanceKm}km` : null,
                요금: payment && formatWon(payment.amount),
                // 내기 전에는 결제 수단이 바뀔 수 있다.
                '결제 수단': payment && !isUnpaid ? METHOD_LABEL[payment.method] : null,
                '결제한 시각':
                  payment?.paidAt && `${formatDay(payment.paidAt)} ${formatTime(payment.paidAt)}`,
              }}
            />
            {side === 'passenger' && trip.driverId && (
              <Card>
                <DriverSummary driverId={trip.driverId} />
              </Card>
            )}
            {isUnpaid &&
              (side === 'passenger' ? (
                <Actions>
                  <PayFare payment={payment} />
                </Actions>
              ) : (
                <CollectPayment
                  payment={payment}
                  pending={collect.isPending}
                  error={errorMessage(collect.error)}
                  onCollect={(method) => collect.mutate({ payment, method })}
                />
              ))}
          </>
        );
      }}
    </Loadable>
  );
}
