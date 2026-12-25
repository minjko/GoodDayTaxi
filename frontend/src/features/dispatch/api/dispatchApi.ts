import { z } from 'zod';
import type { ApiClient } from '@/shared/api/client';
import { serverTime } from '@/shared/api/serverTime';
import type { CallRequest, Dispatch, DispatchStage, IncomingCall } from '../model/dispatch';

/** 서버의 상태 이름은 이 파일 밖으로 나가지 않는다. TIMEOUT은 서버가 목록에서 빼고 보낸다. */
const STAGE: Record<string, DispatchStage> = {
  REQUESTED: 'searching',
  ASSIGNING: 'searching',
  ASSIGNED: 'searching',
  ACCEPTED: 'accepted',
  TRIP_REQUEST: 'accepted',
  TRIP_READY: 'handedOver',
  CANCELED: 'canceled',
};

const dispatchSchema = z
  .object({
    dispatchId: z.string().min(1),
    pickupAddress: z.string(),
    destinationAddress: z.string(),
    dispatchStatus: z.string(),
    requestCreatedAt: serverTime,
  })
  .transform(
    (raw): Dispatch => ({
      id: raw.dispatchId,
      pickup: raw.pickupAddress,
      destination: raw.destinationAddress,
      stage: STAGE[raw.dispatchStatus] ?? 'unknown',
      requestedAt: raw.requestCreatedAt,
    }),
  );

export interface DispatchApi {
  request(call: CallRequest): Promise<Dispatch>;
  /** 승객의 가장 최근 호출. 시간이 지나 끝난 호출은 나오지 않는다. */
  latest(): Promise<Dispatch | null>;
  cancel(id: string): Promise<void>;
  /** 기사에게 온 콜. 최근 콜이 먼저다. */
  incoming(): Promise<IncomingCall[]>;
  accept(id: string): Promise<void>;
  reject(id: string): Promise<void>;
}

export function createDispatchApi(api: ApiClient): DispatchApi {
  const command = async (path: `/api/v1/${string}`) => {
    await api.request(path, { method: 'PATCH', schema: z.unknown() });
  };
  return {
    request: ({ pickup, destination }) =>
      api.request('/api/v1/dispatches', {
        method: 'POST',
        body: { pickupAddress: pickup.trim(), destinationAddress: destination.trim() },
        schema: dispatchSchema,
      }),
    async latest() {
      const all = await api.request('/api/v1/dispatches', { schema: z.array(dispatchSchema) });
      return newestFirst(all)[0] ?? null;
    },
    cancel: (id) => command(`/api/v1/dispatches/${encodeURIComponent(id)}/cancel`),
    async incoming() {
      const calls = await api.request('/api/v1/dispatches/driver/pending', {
        schema: z.array(dispatchSchema),
      });
      // 같은 기사에게 다시 보낸 콜은 서버 목록에 여러 번 나온다.
      return newestFirst([...new Map(calls.map((call) => [call.id, call])).values()]);
    },
    accept: (id) => command(`/api/v1/dispatches/driver/${encodeURIComponent(id)}/accept`),
    reject: (id) => command(`/api/v1/dispatches/driver/${encodeURIComponent(id)}/reject`),
  };
}

function newestFirst(calls: Dispatch[]): Dispatch[] {
  return calls.toSorted((a, b) => b.requestedAt.getTime() - a.requestedAt.getTime());
}
