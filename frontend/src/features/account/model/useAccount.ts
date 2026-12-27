import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Profile, Vehicle } from './account';
import { useAccountApi } from './AccountContext';

const PROFILE_KEY = ['profile'] as const;
const driverKey = (driverId: string) => ['driver', driverId] as const;
/** 이름과 차량은 자주 바뀌지 않아 화면을 옮길 때마다 다시 묻지 않는다. */
const STALE_MS = 5 * 60 * 1000;

export function useProfile() {
  const api = useAccountApi();
  return useQuery({
    queryKey: PROFILE_KEY,
    queryFn: () => api.myProfile(),
    staleTime: STALE_MS,
  });
}

/** 승객에게는 배정된 기사, 기사에게는 자기 자신의 정보 */
export function useDriver(driverId: string) {
  const api = useAccountApi();
  return useQuery({
    queryKey: driverKey(driverId),
    queryFn: () => api.driver(driverId),
    staleTime: STALE_MS,
  });
}

export function useUpdateProfile() {
  const api = useAccountApi();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (profile: Pick<Profile, 'name' | 'phone'>) => api.updateProfile(profile),
    // 기사는 자기 이름이 차량 정보와 함께 온다.
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: PROFILE_KEY }),
        client.invalidateQueries({ queryKey: ['driver'] }),
      ]),
  });
}

export function useUpdateVehicle() {
  const api = useAccountApi();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (vehicle: Vehicle) => api.updateVehicle(vehicle),
    onSuccess: () => client.invalidateQueries({ queryKey: ['driver'] }),
  });
}

/** 다시 물어 확인한 상태만 보여 준다. 바뀌지 않았는데 쉬는 줄 알면 콜을 놓친다. */
export function useSetOnline(driverId: string) {
  const api = useAccountApi();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (isOnline: boolean) => api.setOnline(isOnline),
    onSettled: () => client.invalidateQueries({ queryKey: driverKey(driverId) }),
  });
}
