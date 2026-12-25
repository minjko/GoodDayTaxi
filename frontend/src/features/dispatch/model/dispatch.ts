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

export interface CallRequest {
  pickup: string;
  destination: string;
}
