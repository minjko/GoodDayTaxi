import { describe, expect, it } from 'vitest';
import { parseEndTrip } from './endTripForm';

describe('운행 종료 입력', () => {
  it('숫자로 바꾼다', () => {
    expect(parseEndTrip({ distance: ' 3.5 ', duration: '12' })).toEqual({
      ok: true,
      report: { distanceKm: 3.5, durationMinutes: 12 },
    });
  });

  it.each([
    ['', '12'],
    ['0', '12'],
    ['-3', '12'],
    ['3,5', '12'],
    ['1e3', '12'],
    ['3.55', '12'],
    ['1001', '12'],
    ['3.5', '0'],
    ['3.5', '1.5'],
    ['3.5', '1441'],
  ])('요금이 잘못 정해질 값은 받지 않는다: 거리 "%s", 시간 "%s"', (distance, duration) => {
    expect(parseEndTrip({ distance, duration }).ok).toBe(false);
  });
});
