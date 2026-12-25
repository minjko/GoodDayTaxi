import { createContext, use, type ReactNode } from 'react';
import type { Checkout } from '@/features/payment';
import type { PaymentWidget } from '@/shared/platform/paymentWidget';
import type { RideApis } from './loadRide';

/** 이용 흐름이 필요로 하는 것. 실제 구현은 app에서 연결하고, 시험에서는 가짜로 바꾼다. */
export interface RideServices extends RideApis {
  checkout: Checkout;
  /** 결제창 설정이 없으면 null이다. */
  paymentWidget: PaymentWidget | null;
}

const RideContext = createContext<RideServices | null>(null);

export function RideProvider({ services, children }: { services: RideServices; children: ReactNode }) {
  return <RideContext value={services}>{children}</RideContext>;
}

export function useRideServices(): RideServices {
  const services = use(RideContext);
  if (!services) throw new Error('RideProvider 안에서만 쓸 수 있다.');
  return services;
}
