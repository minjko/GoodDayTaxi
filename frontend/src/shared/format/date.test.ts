import { expect, it } from 'vitest';
import { formatDay, formatTime } from './date';

it('기기의 시간대와 상관없이 한국 시각으로 보여 준다', () => {
  const lateNight = new Date('2026-12-23T15:10:00Z');
  expect(formatTime(lateNight)).toBe('오전 12:10');
  expect(formatDay(lateNight)).toBe('12월 24일');
});
