/** 이용자의 기기가 어느 나라에 있든 한국 시각으로 보여 준다. */
const TIME_ZONE = 'Asia/Seoul';

const time = new Intl.DateTimeFormat('ko-KR', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});
const day = new Intl.DateTimeFormat('ko-KR', {
  month: 'long',
  day: 'numeric',
  timeZone: TIME_ZONE,
});

/** 예: 오후 2:10 */
export const formatTime = (date: Date) => time.format(date);
/** 예: 12월 23일 */
export const formatDay = (date: Date) => day.format(date);
