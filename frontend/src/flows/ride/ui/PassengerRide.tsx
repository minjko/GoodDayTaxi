import type { ReactNode } from 'react';
import { formatWon, METHOD_LABEL } from '@/features/payment';
import { errorMessage } from '@/shared/api/errorMessage';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Elapsed } from '@/shared/ui/Elapsed';
import { Notice } from '@/shared/ui/Notice';
import { RouteInfo } from '@/shared/ui/RouteInfo';
import { Stack } from '@/shared/ui/Stack';
import type { Ride } from '../ride';
import { useCancelCall } from '../useRide';
import { AppPayment } from './AppPayment';
import { WaitingLong } from './WaitingLong';

interface PassengerRideProps {
  ride: Ride;
  /** 다시 호출하는 화면의 주소 */
  callPath: string;
  homePath: string;
}

/** 승객이 보는 이용 상세. 단계마다 무엇을 보여 줄지만 정한다. */
export function PassengerRide({ ride, callPath, homePath }: PassengerRideProps) {
  switch (ride.phase) {
    case 'none':
      return (
        <Stack>
          <p>진행 중인 이용이 없어요.</p>
          <ButtonLink to={callPath}>택시 부르기</ButtonLink>
        </Stack>
      );
    case 'searching':
      return (
        <Stack>
          <Heading>기사님을 찾고 있어요</Heading>
          <p>
            <Elapsed since={ride.requestedAt} /> 지났어요. 최대 10분까지 찾아요.
          </p>
          <RouteInfo {...ride.route} />
          <CancelCall dispatchId={ride.dispatchId} />
        </Stack>
      );
    case 'preparing':
      return (
        <Stack>
          <Heading>곧 배정돼요</Heading>
          <p>기사님이 콜을 받았어요. 잠시만 기다려 주세요.</p>
          <RouteInfo {...ride.route} />
          <WaitingLong since={ride.since}>
            <p>배정이 늦어지고 있어요. 계속되면 취소하고 다시 불러 주세요.</p>
            <CancelCall dispatchId={ride.dispatchId} />
          </WaitingLong>
        </Stack>
      );
    case 'ready':
      return (
        <Stack>
          <Heading>기사님이 배정됐어요</Heading>
          <p>출발지에서 기다려 주세요.</p>
          <RouteInfo {...ride.route} />
        </Stack>
      );
    case 'driving':
      return (
        <Stack>
          <Heading>도착지로 가고 있어요</Heading>
          <RouteInfo {...ride.route} />
        </Stack>
      );
    case 'settling':
      return (
        <Stack>
          <Heading>요금을 계산하고 있어요</Heading>
          <RouteInfo {...ride.route} />
        </Stack>
      );
    case 'paying':
      return (
        <Stack>
          <Heading>요금은 {formatWon(ride.payment.amount)}이에요</Heading>
          <RouteInfo {...ride.route} />
          {ride.payment.method === 'toss' ? (
            <AppPayment payment={ride.payment} />
          ) : (
            <p>
              현금이나 카드는 기사님께 직접 내 주세요. 앱에서 결제하려면 기사님께 말씀해 주세요.
            </p>
          )}
        </Stack>
      );
    case 'completed':
      return (
        <Stack>
          <Heading>결제가 끝났어요</Heading>
          <p>
            {METHOD_LABEL[ride.payment.method]} {formatWon(ride.payment.amount)}
          </p>
          <RouteInfo {...ride.route} />
          <ButtonLink to={homePath}>홈으로</ButtonLink>
        </Stack>
      );
    case 'canceled':
      return (
        <Stack>
          <Heading>이용이 취소됐어요</Heading>
          <RouteInfo {...ride.route} />
          <ButtonLink to={callPath}>다시 호출하기</ButtonLink>
        </Stack>
      );
    case 'timedOut':
      return (
        <Stack>
          <Heading>기사님을 찾지 못했어요</Heading>
          <p>지금은 받을 수 있는 기사님이 없어요. 잠시 후 다시 불러 주세요.</p>
          <RouteInfo {...ride.route} />
          <ButtonLink to={callPath}>다시 호출하기</ButtonLink>
        </Stack>
      );
    case 'unknown':
      return <p role="status">이용 상태를 확인하고 있어요.</p>;
  }
}

/** 단계가 바뀌면 화면을 읽어 주는 기능이 새 제목을 읽는다. */
function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 role="status" aria-atomic="true">
      {children}
    </h2>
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
