import { z } from 'zod';
import type { ApiClient } from '@/shared/api/client';
import { serverTime } from '@/shared/api/serverTime';
import type { Trip, TripPage, TripReport, TripStage } from '../model/trip';

const STAGE: Record<string, TripStage> = {
  CREATED: 'ready',
  READY: 'ready',
  STARTED: 'driving',
  ENDED: 'ended',
  CANCELED: 'canceled',
};

const tripSchema = z
  .object({
    tripId: z.string().min(1),
    status: z.string(),
    pickupAddress: z.string(),
    destinationAddress: z.string(),
    startTime: serverTime,
    endTime: serverTime.nullable(),
    driverId: z.string().nullish(),
    totalDistance: z.number().nullish(),
  })
  .transform((raw): Trip => {
    const stage = STAGE[raw.status] ?? 'unknown';
    return {
      id: raw.tripId,
      stage,
      pickup: raw.pickupAddress,
      destination: raw.destinationAddress,
      startedAt: raw.startTime,
      // 서버는 끝나지 않은 운행에도 종료 시각을 채워 보낸다.
      endedAt: stage === 'ended' ? raw.endTime : null,
      driverId: raw.driverId ?? null,
      distanceKm: raw.totalDistance ?? 0,
    };
  });

const PAGE_SIZE = 10;

export interface TripApi {
  passengerActive(): Promise<Trip | null>;
  passengerLatest(): Promise<Trip | null>;
  driverLatest(): Promise<Trip | null>;
  byId(id: string): Promise<Trip>;
  /** page는 0부터 센다. */
  passengerPage(page: number): Promise<TripPage>;
  driverPage(page: number): Promise<TripPage>;
  start(id: string): Promise<void>;
  end(id: string, report: TripReport): Promise<void>;
}

export function createTripApi(api: ApiClient): TripApi {
  const command = async (path: `/api/v1/${string}`, body?: unknown) => {
    await api.request(path, { method: 'PUT', body, schema: z.unknown() });
  };
  async function pageOf(who: 'passengers' | 'drivers', page: number): Promise<TripPage> {
    const { trips, totalCount } = await api.request(
      `/api/v1/trips/${who}?page=${page}&size=${PAGE_SIZE}`,
      {
        schema: z.object({
          trips: z.array(tripSchema),
          totalCount: z.number(),
        }),
      },
    );
    return { trips, hasNext: (page + 1) * PAGE_SIZE < totalCount };
  }
  return {
    passengerActive: () =>
      api.request('/api/v1/trips/passengers/active', {
        schema: tripSchema.nullable(),
      }),
    async passengerLatest() {
      // 승객의 페이지 조회는 순서가 정해져 있지 않아, 최근 운행이 먼저 오는 전체 목록을 쓴다.
      const { trips } = await api.request('/api/v1/trips', {
        schema: z.object({ trips: z.array(tripSchema) }),
      });
      return trips[0] ?? null;
    },
    async driverLatest() {
      const { trips } = await api.request('/api/v1/trips/drivers?page=0&size=1', {
        schema: z.object({ trips: z.array(tripSchema) }),
      });
      return trips[0] ?? null;
    },
    byId: (id) =>
      api.request(`/api/v1/trips/${encodeURIComponent(id)}`, {
        schema: tripSchema,
      }),
    passengerPage: (page) => pageOf('passengers', page),
    driverPage: (page) => pageOf('drivers', page),
    start: (id) => command(`/api/v1/trips/${encodeURIComponent(id)}/start`),
    end: (id, { distanceKm, durationMinutes }) =>
      command(`/api/v1/trips/${encodeURIComponent(id)}/end`, {
        totalDistance: distanceKm,
        totalDuration: durationMinutes * 60,
        // 서버가 꼭 받아야 한다고 정했지만 쓰지는 않는다. 결제는 늘 카드로 만들어지고, 방법은 요금이 나온 뒤에 바꾼다.
        paymentMethod: 'CARD',
      }),
  };
}
