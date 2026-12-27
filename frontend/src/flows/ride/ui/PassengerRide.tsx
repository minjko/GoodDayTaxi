import type { ReactNode } from 'react';
import { DriverSummary } from '@/features/account';
import { formatWon, METHOD_LABEL } from '@/features/payment';
import { errorMessage } from '@/shared/api/errorMessage';
import { formatDay } from '@/shared/format/date';
import { Actions } from '@/shared/ui/Actions';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Card } from '@/shared/ui/Card';
import { Elapsed } from '@/shared/ui/Elapsed';
import { InfoList } from '@/shared/ui/InfoList';
import { Notice } from '@/shared/ui/Notice';
import { RouteInfo } from '@/shared/ui/RouteInfo';
import { StatusHeading } from '@/shared/ui/StatusHeading';
import { Timeline } from '@/shared/ui/Timeline';
import type { Ride } from '../ride';
import { useCancelCall } from '../useRide';
import { AppPayment } from './AppPayment';
import { passengerSteps, passengerTitle } from './passengerSteps';
import { WaitingLong } from './WaitingLong';

interface PassengerRideProps {
  ride: Ride;
  /** 다시 호출하는 화면의 주소 */
  callPath: string;
  homePath: string;
}

/** 승객이 보는 이용 상세. 단계마다 무엇을 보여 줄지만 정한다. */
export function PassengerRide({ ride, callPath, homePath }: PassengerRideProps) {
  const title = passengerTitle(ride);
  switch (ride.phase) {
    case 'none':
      return (
        <>
          <StatusHeading title={title} />
          <Actions>
            <ButtonLink to={callPath}>택시 부르기</ButtonLink>
          </Actions>
        </>
      );
    case 'searching':
      return (
        <>
          <StatusHeading title={title} />
          <p>
            <Elapsed since={ride.requestedAt} /> 지났어요.
          </p>
          <Progress ride={ride} />
          <Actions>
            <CancelCall dispatchId={ride.dispatchId} />
          </Actions>
        </>
      );
    case 'preparing':
      return (
        <>
          <StatusHeading title={title}>잠시만 기다려 주세요.</StatusHeading>
          <Progress ride={ride} />
          <WaitingLong since={ride.since}>
            <Actions>
              <p>배정이 늦어지고 있어요. 계속되면 취소하고 다시 불러 주세요.</p>
              <CancelCall dispatchId={ride.dispatchId} />
            </Actions>
          </WaitingLong>
        </>
      );
    case 'ready':
      return (
        <>
          <StatusHeading title={title}>차량 번호를 확인하고 타 주세요.</StatusHeading>
          <DriverOf driverId={ride.trip.driverId} />
          <Progress ride={ride} />
        </>
      );
    case 'driving':
      return (
        <>
          <StatusHeading title={title} />
          <DriverOf driverId={ride.trip.driverId} />
          <Progress ride={ride} />
        </>
      );
    case 'settling':
      return (
        <>
          <StatusHeading title={title} />
          <Progress ride={ride} />
        </>
      );
    case 'paying':
      return (
        <>
          <StatusHeading
            title={
              ride.payment.method === 'toss'
                ? `${formatWon(ride.payment.amount)}을\n결제할까요?`
                : `요금은\n${formatWon(ride.payment.amount)}이에요`
            }
          />
          <Card>
            <RouteInfo {...ride.route} />
          </Card>
          <InfoList
            items={{
              '이용한 날': formatDay(ride.trip.startedAt),
              '결제 수단': METHOD_LABEL[ride.payment.method],
            }}
          />
          <Actions>
            {ride.payment.method === 'toss' ? (
              <AppPayment payment={ride.payment} />
            ) : (
              <p>
                현금이나 카드는 기사님께 직접 내 주세요. 앱에서 결제하려면 기사님께 말씀해 주세요.
              </p>
            )}
          </Actions>
        </>
      );
    case 'completed':
      return (
        <>
          <StatusHeading title={title}>이용해 주셔서 고마워요.</StatusHeading>
          <Card>
            <RouteInfo {...ride.route} />
          </Card>
          <InfoList
            items={{
              '이용한 날': formatDay(ride.trip.startedAt),
              '결제 수단': METHOD_LABEL[ride.payment.method],
              '결제한 금액': formatWon(ride.payment.amount),
            }}
          />
          <Actions>
            <ButtonLink to={homePath}>홈으로</ButtonLink>
          </Actions>
        </>
      );
    case 'canceled':
      return <Ended title={title} route={ride.route} callPath={callPath} />;
    case 'timedOut':
      return (
        <Ended title={title} route={ride.route} callPath={callPath}>
          지금은 받을 수 있는 기사님이 없어요. 잠시 후 다시 불러 주세요.
        </Ended>
      );
    case 'unknown':
      return <StatusHeading title={title}>잠시만 기다려 주세요.</StatusHeading>;
  }
}

function Progress({ ride }: { ride: Parameters<typeof passengerSteps>[0] }) {
  return (
    <>
      <Timeline {...passengerSteps(ride)} />
      <Card>
        <RouteInfo {...ride.route} />
      </Card>
    </>
  );
}

function DriverOf({ driverId }: { driverId: string | null }) {
  return (
    driverId && (
      <Card>
        <DriverSummary driverId={driverId} />
      </Card>
    )
  );
}

function Ended({
  title,
  route,
  callPath,
  children,
}: {
  title: string;
  route: { pickup: string; destination: string };
  callPath: string;
  children?: ReactNode;
}) {
  return (
    <>
      <StatusHeading title={title}>{children}</StatusHeading>
      <Card>
        <RouteInfo {...route} />
      </Card>
      <Actions>
        <ButtonLink to={callPath}>다시 부르기</ButtonLink>
      </Actions>
    </>
  );
}

function CancelCall({ dispatchId }: { dispatchId: string }) {
  const cancel = useCancelCall();
  return (
    <>
      <Notice>{errorMessage(cancel.error)}</Notice>
      <Button
        variant="quiet"
        pending={cancel.isPending}
        onClick={() => cancel.mutate(dispatchId)}
      >
        호출 취소
      </Button>
    </>
  );
}
