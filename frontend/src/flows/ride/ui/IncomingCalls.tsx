import { IncomingCallList, type IncomingCall } from '@/features/dispatch';
import { errorMessage } from '@/shared/api/errorMessage';
import { formatTime } from '@/shared/format/date';
import { Actions } from '@/shared/ui/Actions';
import { Button } from '@/shared/ui/Button';
import { Notice } from '@/shared/ui/Notice';
import { RouteInfo } from '@/shared/ui/RouteInfo';
import { StatusHeading } from '@/shared/ui/StatusHeading';
import { useAnswerCall, useIncomingCalls } from '../useRide';
import styles from './IncomingCalls.module.css';

export function IncomingCalls({ linkTo }: { linkTo: (call: IncomingCall) => string }) {
  const { data: calls, error } = useIncomingCalls();
  return (
    <>
      {calls?.length ? (
        <StatusHeading title={`대기 중인 콜이 ${calls.length}건 있어요`} />
      ) : (
        <StatusHeading title="콜을 기다리고 있어요">새 콜이 오면 여기에 바로 보여요.</StatusHeading>
      )}
      <Notice>{errorMessage(error)}</Notice>
      {calls && <IncomingCallList calls={calls} linkTo={linkTo} />}
    </>
  );
}

export function IncomingCallDetail({
  callId,
  onAnswered,
}: {
  callId: string;
  onAnswered: () => void;
}) {
  const { data: calls, error } = useIncomingCalls();
  const { accept, reject } = useAnswerCall();
  const call = calls?.find(({ id }) => id === callId);
  const isAnswering = accept.isPending || reject.isPending;

  if (!calls)
    return error ? (
      <Notice>{errorMessage(error)}</Notice>
    ) : (
      <p role="status">불러오고 있어요.</p>
    );
  if (!call)
    return (
      <>
        <StatusHeading title="이미 끝난 콜이에요">다른 콜을 기다려 주세요.</StatusHeading>
        <Notice>{errorMessage(accept.error)}</Notice>
      </>
    );

  return (
    <>
      <StatusHeading title="이 콜을 받을까요?">
        {formatTime(call.requestedAt)}에 요청한 콜이에요
      </StatusHeading>
      <RouteInfo large pickup={call.pickup} destination={call.destination} />
      <Actions>
        <Notice>{errorMessage(accept.error ?? reject.error)}</Notice>
        <div className={styles.answers}>
          <Button
            large
            variant="quiet"
            pending={isAnswering}
            onClick={() => reject.mutate(call, { onSuccess: onAnswered })}
          >
            거절
          </Button>
          <Button
            large
            pending={isAnswering}
            onClick={() => accept.mutate(call, { onSuccess: onAnswered })}
          >
            {accept.isPending ? '콜을 받고 있어요' : '콜 받기'}
          </Button>
        </div>
      </Actions>
    </>
  );
}
