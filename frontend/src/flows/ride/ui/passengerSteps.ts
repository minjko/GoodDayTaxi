import { formatTime } from '@/shared/format/date';
import type { TimelineStep } from '@/shared/ui/Timeline';
import type { Ride } from '../ride';

/** 홈의 카드와 이용 상세가 같은 말로 알려 주도록 단계의 제목을 한곳에서 정한다. */
export function passengerTitle(ride: Ride): string {
  switch (ride.phase) {
    case 'none':
      return '진행 중인 이용이 없어요';
    case 'searching':
      return '기사님을 찾고 있어요';
    case 'preparing':
      return '곧 배정돼요';
    case 'ready':
      return '기사님이 배정됐어요';
    case 'driving':
      return '도착지로 가고 있어요';
    case 'settling':
      return '요금을 계산하고 있어요';
    case 'paying':
      return '요금을 결제해 주세요';
    case 'completed':
      return '결제가 끝났어요';
    case 'canceled':
      return '이용이 취소됐어요';
    case 'timedOut':
      return '기사님을 찾지 못했어요';
    case 'unknown':
      return '이용 상태를 확인하고 있어요';
  }
}

type WaitingRide = Extract<
  Ride,
  { phase: 'searching' | 'preparing' | 'ready' | 'driving' | 'settling' }
>;

const PROGRESS: Record<WaitingRide['phase'], { current: number; detail: string }> = {
  searching: { current: 1, detail: '최대 10분까지 찾아요' },
  preparing: { current: 1, detail: '기사님이 콜을 받았어요' },
  ready: { current: 1, detail: '탑승을 기다리고 있어요' },
  driving: { current: 2, detail: '도착하면 요금을 알려 드려요' },
  settling: { current: 3, detail: '잠시만 기다려 주세요' },
};

/** 호출부터 결제까지의 순서와 지금 위치 */
export function passengerSteps(ride: WaitingRide): { steps: TimelineStep[]; current: number } {
  const { current, detail } = PROGRESS[ride.phase];
  const requestedAt = 'requestedAt' in ride ? ride.requestedAt : null;
  const assignedAt = 'trip' in ride ? ride.trip.startedAt : null;
  const steps: TimelineStep[] = [
    { title: '호출 접수', detail: requestedAt ? formatTime(requestedAt) : undefined },
    { title: '기사 배정', detail: assignedAt ? formatTime(assignedAt) : undefined },
    { title: '운행' },
    { title: '결제' },
  ];
  return {
    current,
    steps: steps.map((step, index) => (index === current ? { ...step, detail } : step)),
  };
}
