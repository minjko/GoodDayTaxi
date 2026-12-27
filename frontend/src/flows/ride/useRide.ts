import {
  skipToken,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { recentPlaces, type CallRequest, type IncomingCall } from '@/features/dispatch';
import type { Payment, PaymentMethod } from '@/features/payment';
import type { TripReport } from '@/features/trip';
import { loadHistory, loadPastRide } from './history';
import { loadDriverRide, loadPassengerRide } from './loadRide';
import { isLive, type Ride } from './ride';
import { useRideServices } from './RideContext';

/** 서버가 먼저 알려 주는 기능이 없어 이 간격으로 다시 묻는다. 웹소켓이 생기면 이 파일만 바꾼다. */
const POLL_MS = 3000;

type Side = 'passenger' | 'driver';
const rideKey = (side: Side) => ['ride', side] as const;
const HISTORY_KEY = ['history'] as const;
const CALLS_KEY = ['incomingCalls'] as const;
/** 이 기기에서 거절한 콜 번호. 로그아웃하면 다른 서버 데이터와 함께 지워진다. */
const REJECTED_KEY = ['rejectedCalls'] as const;
const NONE: Ride = { phase: 'none' };

export function useRide(side: Side) {
  const services = useRideServices();
  const client = useQueryClient();
  return useQuery({
    queryKey: rideKey(side),
    queryFn: () => {
      const previous = client.getQueryData<Ride>(rideKey(side)) ?? NONE;
      return side === 'passenger'
        ? loadPassengerRide(services, previous)
        : loadDriverRide(services, previous);
    },
    refetchInterval: ({ state }) => (state.data && !isLive(state.data) ? false : POLL_MS),
  });
}

/** 지난 이용과 결제. 두 화면이 같은 자료를 나눠 쓴다. */
export function useHistory(side: Side) {
  const services = useRideServices();
  return useInfiniteQuery({
    queryKey: [...HISTORY_KEY, side],
    queryFn: ({ pageParam }) => loadHistory(services, side, pageParam),
    initialPageParam: 0,
    getNextPageParam: ({ nextPage }) => nextPage,
    select: ({ pages }) => pages.flatMap(({ rides }) => rides),
  });
}

export function usePastRide(tripId: string) {
  const services = useRideServices();
  return useQuery({
    queryKey: [...HISTORY_KEY, 'one', tripId],
    queryFn: () => loadPastRide(services, tripId),
  });
}

/** 최근에 간 곳. 없거나 불러오지 못하면 보여 주지 않으면 그만이라 오류를 알리지 않는다. */
export function useRecentPlaces() {
  const { dispatch } = useRideServices();
  const { data = [] } = useQuery({
    queryKey: ['recentPlaces'],
    queryFn: async () => recentPlaces(await dispatch.mine(), 3),
  });
  return data;
}

/** 받을 수 있는 콜. 서버는 거절한 콜도 계속 보내므로 여기서 뺀다. */
export function useIncomingCalls() {
  const { dispatch } = useRideServices();
  const { data: rejected = [] } = useQuery<string[]>({
    queryKey: REJECTED_KEY,
    queryFn: skipToken,
    staleTime: Infinity,
    gcTime: Infinity,
  });
  return useQuery({
    queryKey: CALLS_KEY,
    queryFn: () => dispatch.incoming(),
    refetchInterval: POLL_MS,
    select: (calls) => calls.filter(({ id }) => !rejected.includes(id)),
  });
}

/**
 * 버튼을 누르면 서버에 보내고, 성공이든 실패든 단계를 다시 묻는다.
 * 응답을 못 받았어도 서버에서는 처리됐을 수 있기 때문이다. 다시 묻는 동안에도 버튼은 잠겨 있다.
 */
function useRideAction<Input>(side: Side, act: (input: Input) => Promise<void>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: act,
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: rideKey(side) }),
        client.invalidateQueries({ queryKey: HISTORY_KEY }),
      ]),
  });
}

/** 서버의 답을 기다리지 않고 알 수 있는 단계를 바로 보여 준다. 늦게 온 이전 조회가 덮어쓰지 않게 먼저 멈춘다. */
function useShowRide(side: Side) {
  const client = useQueryClient();
  return async (ride: Ride) => {
    await client.cancelQueries({ queryKey: rideKey(side) });
    client.setQueryData<Ride>(rideKey(side), ride);
  };
}

export function useRequestCall() {
  const { dispatch } = useRideServices();
  const show = useShowRide('passenger');
  return useRideAction('passenger', async (call: CallRequest) => {
    const created = await dispatch.request(call);
    await show({
      phase: 'searching',
      dispatchId: created.id,
      route: { pickup: created.pickup, destination: created.destination },
      requestedAt: created.requestedAt,
    });
  });
}

export function useCancelCall() {
  const { dispatch } = useRideServices();
  return useRideAction('passenger', (dispatchId: string) => dispatch.cancel(dispatchId));
}

export function useAnswerCall() {
  const { dispatch, trip } = useRideServices();
  const client = useQueryClient();
  const show = useShowRide('driver');
  const refreshCalls = () => client.invalidateQueries({ queryKey: CALLS_KEY });

  const accept = useMutation({
    mutationFn: async (call: IncomingCall) => {
      const before = await trip.driverLatest();
      await dispatch.accept(call.id);
      await show({
        phase: 'preparing',
        dispatchId: call.id,
        route: { pickup: call.pickup, destination: call.destination },
        since: new Date(),
        afterTripId: before?.id ?? null,
      });
    },
    onSettled: refreshCalls,
  });
  const reject = useMutation({
    mutationFn: (call: IncomingCall) => dispatch.reject(call.id),
    onSuccess: (_, call) =>
      client.setQueryData<string[]>(REJECTED_KEY, (ids = []) => [...ids, call.id]),
    onError: refreshCalls,
  });
  return { accept, reject };
}

export function useStartTrip() {
  const { trip } = useRideServices();
  return useRideAction('driver', (tripId: string) => trip.start(tripId));
}

export function useEndTrip() {
  const { trip } = useRideServices();
  return useRideAction('driver', ({ tripId, report }: { tripId: string; report: TripReport }) =>
    trip.end(tripId, report),
  );
}

/** 현금과 카드는 받았다고 확정까지 하고, 토스는 승객 앱에 결제를 맡긴다. */
export function useCollectPayment() {
  const services = useRideServices();
  return useRideAction(
    'driver',
    async ({ payment, method }: { payment: Payment; method: PaymentMethod }) => {
      if (method !== payment.method) await services.payment.changeMethod(payment.id, method);
      if (method !== 'toss') await services.payment.confirmDirect(payment.id);
    },
  );
}

export function useConfirmCheckout() {
  const { checkout } = useRideServices();
  return useRideAction('passenger', (payment: Payment) => checkout.confirm(payment));
}

/** 준비 중에서 벗어나지 못할 때 기사가 목록으로 돌아간다. */
export function useLeaveRide() {
  const show = useShowRide('driver');
  return () => void show(NONE);
}
