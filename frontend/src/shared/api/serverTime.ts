import { z } from 'zod';

/**
 * 서버는 시간대 표시 없이 시각을 보낸다. 예: 2026-12-25T15:04:05.123456
 * 서버가 한국 시각으로 돈다고 정해 두고 여기서만 바꾼다. 서버의 시간대가 바뀌면 이 값만 고친다.
 */
const SERVER_OFFSET = '+09:00';

export const serverTime = z.string().transform((value, context) => {
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(:\d{2})?(\.\d{1,3})?\d*$/.exec(value);
  const date = match && new Date(`${match[1]}${match[2] ?? ':00'}${match[3] ?? ''}${SERVER_OFFSET}`);
  if (!date || Number.isNaN(date.getTime())) {
    context.addIssue({ code: 'custom', message: '서버 시각의 모양이 다르다.' });
    return z.NEVER;
  }
  return date;
});
