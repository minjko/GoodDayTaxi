/** 화면에서 쓰는 호출(배차). 서버의 상태 여덟 가지를 화면이 구별해야 하는 네 가지로 줄인다. */
export type DispatchStage =
  | 'searching' // 기사를 찾는 중
  | 'accepted' // 기사가 수락해 운행을 만드는 중
  | 'handedOver' // 운행이 만들어져 이제 운행을 보면 된다
  | 'canceled'
  | 'unknown';

export interface Dispatch {
  id: string;
  pickup: string;
  destination: string;
  stage: DispatchStage;
  requestedAt: Date;
}

/** 기사에게 온 콜 */
export type IncomingCall = Omit<Dispatch, 'stage'>;

export interface RecentPlace {
  address: string;
  date: Date;
}

/** 같은 곳은 가장 최근 것 하나만 남긴다. 최근 호출이 먼저인 목록을 받는다. */
export function recentPlaces(calls: readonly Dispatch[], limit: number): RecentPlace[] {
  const places = new Map<string, RecentPlace>();
  for (const { stage, destination, requestedAt } of calls)
    if (stage !== 'canceled' && !places.has(destination))
      places.set(destination, { address: destination, date: requestedAt });
  return [...places.values()].slice(0, limit);
}

export interface CallRequest {
  pickup: string;
  destination: string;
}
