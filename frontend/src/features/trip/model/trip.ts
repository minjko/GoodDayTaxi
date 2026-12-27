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
}

export interface TripReport {
  distanceKm: number;
  durationMinutes: number;
}
