export type TripStage = 'ready' | 'driving' | 'ended' | 'canceled' | 'unknown';

export interface Trip {
  id: string;
  stage: TripStage;
  pickup: string;
  destination: string;
  /** 운행을 시작하기 전에는 배정된 시각이다. */
  startedAt: Date;
  endedAt: Date | null;
  /** 목록 조회에는 들어 있지 않다. */
  driverId: string | null;
  /** 운행이 끝나기 전에는 0이다. */
  distanceKm: number;
}

/** 지난 운행의 한 쪽. 최근 운행이 먼저다. */
export interface TripPage {
  trips: Trip[];
  hasNext: boolean;
}

export interface TripReport {
  distanceKm: number;
  durationMinutes: number;
}
