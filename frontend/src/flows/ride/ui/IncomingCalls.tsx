import { IncomingCallList, type IncomingCall } from '@/features/dispatch';
import { errorMessage } from '@/shared/api/errorMessage';
import { Button } from '@/shared/ui/Button';
import { Elapsed } from '@/shared/ui/Elapsed';
import { Notice } from '@/shared/ui/Notice';
import { RouteInfo } from '@/shared/ui/RouteInfo';
import { Stack } from '@/shared/ui/Stack';
import { useAnswerCall, useIncomingCalls } from '../useRide';

export function IncomingCalls({ linkTo }: { linkTo: (call: IncomingCall) => string }) {
  const { data: calls, error } = useIncomingCalls();
  return (
    <Stack>
      <h2 role="status">
        {calls?.length ? `새 콜이 ${calls.length}건 있어요` : '콜을 기다리고 있어요'}
      </h2>
      <Notice>{errorMessage(error)}</Notice>
      {calls && <IncomingCallList calls={calls} linkTo={linkTo} />}
    </Stack>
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
      <Stack>
        <Notice>{errorMessage(accept.error)}</Notice>
        <p role="status">이미 끝난 콜이에요. 다른 콜을 기다려 주세요.</p>
      </Stack>
    );

  return (
    <Stack>
      <RouteInfo pickup={call.pickup} destination={call.destination} />
      <p>
        부른 지 <Elapsed since={call.requestedAt} /> 지났어요.
      </p>
      <Notice>{errorMessage(accept.error ?? reject.error)}</Notice>
      <Button
        pending={isAnswering}
        onClick={() => accept.mutate(call, { onSuccess: onAnswered })}
      >
        {accept.isPending ? '수락하고 있어요' : '수락'}
      </Button>
      <Button
        variant="quiet"
        pending={isAnswering}
        onClick={() => reject.mutate(call, { onSuccess: onAnswered })}
      >
        거절
      </Button>
    </Stack>
  );
}
