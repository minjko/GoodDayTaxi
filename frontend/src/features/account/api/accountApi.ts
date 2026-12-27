import { z } from 'zod';
import type { ApiClient } from '@/shared/api/client';
import type { Driver, Profile, Signup, Vehicle } from '../model/account';

const profileSchema = z
  .object({ name: z.string(), email: z.string(), phoneNumber: z.string() })
  .transform(({ name, email, phoneNumber }): Profile => ({
    name,
    email,
    phone: phoneNumber,
  }));

const driverSchema = z
  .object({
    name: z.string(),
    vehicle_number: z.string(),
    vehicle_type: z.string(),
    vehicle_color: z.string(),
    online_status: z.string(),
  })
  .transform((raw): Driver => ({
    name: raw.name,
    vehicle: {
      plate: raw.vehicle_number,
      model: raw.vehicle_type,
      color: raw.vehicle_color,
    },
    isOnline: raw.online_status === 'ONLINE',
  }));

export interface AccountApi {
  myProfile(): Promise<Profile>;
  driver(driverId: string): Promise<Driver>;
  signup(form: Signup): Promise<void>;
  updateProfile(profile: Pick<Profile, 'name' | 'phone'>): Promise<void>;
  updateVehicle(vehicle: Vehicle): Promise<void>;
  /** 회원 탈퇴. 되돌릴 수 없다. */
  leave(): Promise<void>;
  /** 기사가 콜을 받을지, 쉴지 정한다. */
  setOnline(isOnline: boolean): Promise<void>;
}

const vehicleBody = ({ plate, model, color }: Vehicle) => ({
  vehicle_number: plate,
  vehicle_type: model,
  vehicle_color: color,
});

export function createAccountApi(api: ApiClient): AccountApi {
  return {
    async signup({ email, password, name, phone, slackId, vehicle }) {
      await api.request('/api/v1/auth/signup', {
        method: 'POST',
        body: {
          email,
          password,
          name,
          phone_number: phone,
          slack_id: slackId,
          role: vehicle ? 'DRIVER' : 'PASSENGER',
          ...(vehicle && vehicleBody(vehicle)),
        },
        schema: z.unknown(),
      });
    },
    async updateProfile({ name, phone }) {
      await api.request('/api/v1/users/me', {
        method: 'PATCH',
        body: { name, phoneNumber: phone },
        schema: z.unknown(),
      });
    },
    async leave() {
      await api.request('/api/v1/users/me', { method: 'DELETE', schema: z.unknown() });
    },
    async updateVehicle(vehicle) {
      await api.request('/api/v1/drivers/me', {
        method: 'PATCH',
        body: vehicleBody(vehicle),
        schema: z.unknown(),
      });
    },
    myProfile: () => api.request('/api/v1/users/me', { schema: profileSchema }),
    driver: (driverId) =>
      api.request(`/api/v1/drivers/${encodeURIComponent(driverId)}`, {
        schema: driverSchema,
      }),
    async setOnline(isOnline) {
      await api.request('/api/v1/drivers/me/status', {
        method: 'PATCH',
        body: { online_status: isOnline ? 'ONLINE' : 'OFFLINE' },
        schema: z.unknown(),
      });
    },
  };
}
