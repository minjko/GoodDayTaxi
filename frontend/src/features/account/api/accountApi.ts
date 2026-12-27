import { z } from 'zod';
import type { ApiClient } from '@/shared/api/client';
import type { Driver, Profile } from '../model/account';

const profileSchema = z
  .object({ name: z.string(), email: z.string(), phoneNumber: z.string() })
  .transform(({ name, email, phoneNumber }): Profile => ({ name, email, phone: phoneNumber }));

const driverSchema = z
  .object({
    name: z.string(),
    vehicle_number: z.string(),
    vehicle_type: z.string(),
    vehicle_color: z.string(),
    online_status: z.string(),
  })
  .transform(
    (raw): Driver => ({
      name: raw.name,
      vehicle: { plate: raw.vehicle_number, model: raw.vehicle_type, color: raw.vehicle_color },
      isOnline: raw.online_status === 'ONLINE',
    }),
  );

export interface AccountApi {
  myProfile(): Promise<Profile>;
  driver(driverId: string): Promise<Driver>;
  /** 기사가 콜을 받을지, 쉴지 정한다. */
  setOnline(isOnline: boolean): Promise<void>;
}

export function createAccountApi(api: ApiClient): AccountApi {
  return {
    myProfile: () => api.request('/api/v1/users/me', { schema: profileSchema }),
    driver: (driverId) =>
      api.request(`/api/v1/drivers/${encodeURIComponent(driverId)}`, { schema: driverSchema }),
    async setOnline(isOnline) {
      await api.request('/api/v1/drivers/me/status', {
        method: 'PATCH',
        body: { online_status: isOnline ? 'ONLINE' : 'OFFLINE' },
        schema: z.unknown(),
      });
    },
  };
}
