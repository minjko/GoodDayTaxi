import type { ReactNode } from 'react';
import { errorMessage } from '../api/errorMessage';
import { Button } from './Button';
import { Notice } from './Notice';
import { Stack } from './Stack';

interface LoadableProps<Data> {
  /** 서버에 물어본 결과. react-query가 주는 값을 그대로 넘긴다. */
  query: {
    data: Data | undefined;
    error: unknown;
    isFetching: boolean;
    refetch: () => unknown;
  };
  children: (data: Data) => ReactNode;
}

/**
 * 불러오는 중, 실패, 다시 시도를 모든 화면이 같은 모습으로 다룬다.
 * 이미 본 내용이 있으면 연결이 끊겨도 지우지 않고 안내만 더한다.
 */
export function Loadable<Data>({ query, children }: LoadableProps<Data>) {
  const { data, error, isFetching, refetch } = query;
  if (data === undefined)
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
      <Notice>
        {Boolean(error) && '연결이 불안정해요. 마지막으로 확인한 내용을 보여 주고 있어요.'}
      </Notice>
      {children(data)}
    </>
  );
}
