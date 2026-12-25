import { describe, expect, it } from 'vitest';
import { serverTime } from './serverTime';

describe('서버 시각', () => {
  it.each(['2026-12-25T17:26:04.4000747', '2026-12-25T17:26:04.4'])('한국 시각으로 읽는다: %s', (value) => {
    expect(serverTime.parse(value).toISOString()).toBe('2026-12-25T08:26:04.400Z');
  });

  it('초가 0이면 서버가 생략해도 읽는다', () => {
    expect(serverTime.parse('2026-12-25T17:26').toISOString()).toBe('2026-12-25T08:26:00.000Z');
  });

  it.each(['', '어제', '2026-12-25T17:26:04Z', '2026-13-45T17:26:04'])('다른 모양은 거절한다: %s', (value) => {
    expect(serverTime.safeParse(value).success).toBe(false);
  });
});
