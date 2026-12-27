import { expect, it } from 'vitest';
import { recentPlaces, type Dispatch } from './dispatch';

const call = (destination: string, day: number, stage: Dispatch['stage'] = 'handedOver') => ({
  id: `${day}`,
  pickup: '집',
  destination,
  stage,
  requestedAt: new Date(2026, 11, day),
});

it('취소한 호출을 빼고 같은 곳은 한 번만 보여 준다', () => {
  const calls = [call('합정역', 25, 'canceled'), call('시청', 24), call('시청', 23), call('강남역', 22), call('잠실역', 21)];
  expect(recentPlaces(calls, 2).map(({ address }) => address)).toEqual(['시청', '강남역']);
});
