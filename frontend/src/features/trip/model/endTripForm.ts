import type { TripReport } from './trip';

export interface EndTripFields {
  distance: string;
  duration: string;
}
export type EndTripErrors = Partial<Record<keyof EndTripFields, string>>;

const MAX_KM = 1000;
const MAX_MINUTES = 24 * 60;

/**
 * 기사가 적은 값을 서버로 보낼 값으로 바꾼다. 요금이 이 값으로 정해지므로 애매하면 고치지 않고 다시 묻는다.
 * 나중에 거리를 자동으로 재면 이 파일과 입력 화면만 바뀐다.
 */
export function parseEndTrip(
  fields: EndTripFields,
): { ok: true; report: TripReport } | { ok: false; errors: EndTripErrors } {
  const errors: EndTripErrors = {};
  const distance = fields.distance.trim();
  const duration = fields.duration.trim();

  if (!/^\d{1,4}(\.\d)?$/.test(distance) || Number(distance) <= 0 || Number(distance) > MAX_KM)
    errors.distance = '거리를 숫자로 입력해 주세요. 소수점은 한 자리까지예요.';
  if (!/^\d{1,4}$/.test(duration) || Number(duration) <= 0 || Number(duration) > MAX_MINUTES)
    errors.duration = '시간을 분 단위 숫자로 입력해 주세요.';

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    report: { distanceKm: Number(distance), durationMinutes: Number(duration) },
  };
}
