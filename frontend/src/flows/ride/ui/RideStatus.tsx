import type { ReactNode } from 'react';
import { errorMessage } from '@/shared/api/errorMessage';
import { Button } from '@/shared/ui/Button';
import { Notice } from '@/shared/ui/Notice';
import { Stack } from '@/shared/ui/Stack';
import type { Ride } from '../ride';
import { useRide } from '../useRide';

/**
 * 현재 단계를 불러와 children에 넘긴다. 불러오는 중과 실패를 여기서 한 번만 다룬다.
 * 이미 본 단계가 있으면 연결이 끊겨도 화면을 지우지 않고 안내만 더한다.
 */
export function RideStatus({
  side,
  children,
}: {
  side: 'passenger' | 'driver';
  children: (ride: Ride) => ReactNode;
}) {
  const { data, error, isFetching, refetch } = useRide(side);
  if (!data)
    return error ? (
      <Stack>
        <Notice>{errorMessage(error)}</Notice>
        <Button pending={isFetching} onClick={() => void refetch()}>
          다시 시도
        </Button>
      </Stack>
    ) : (
      <p role="status">불러오고 있어요.</p>
    );
  return (
    <>
      <Notice>{error && '연결이 불안정해요. 마지막으로 확인한 상태를 보여 주고 있어요.'}</Notice>
      {children(data)}
    </>
  );
}
