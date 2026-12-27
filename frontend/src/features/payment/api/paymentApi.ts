import { z } from 'zod';
import { ApiError } from '@/shared/api/apiError';
import type { ApiClient } from '@/shared/api/client';
import { serverTime } from '@/shared/api/serverTime';
import type {
  ApprovedCheckout,
  CheckoutOrder,
  Payment,
  PaymentMethod,
  PaymentStage,
} from '../model/payment';

const STAGE: Record<string, PaymentStage> = {
  PENDING: 'unpaid',
  IN_PROCESS: 'unpaid',
  FAILED: 'unpaid',
  COMPLETED: 'paid',
  CANCELED: 'canceled',
  REFUNDED: 'refunded',
};
const METHOD = { CASH: 'cash', CARD: 'card', TOSS_PAY: 'toss' } as const;
const SERVER_METHOD: Record<PaymentMethod, keyof typeof METHOD> = {
  cash: 'CASH',
  card: 'CARD',
  toss: 'TOSS_PAY',
};

const paymentSchema = z
  .object({
    paymentId: z.string().min(1),
    tripId: z.string().min(1),
    amount: z.number().int().nonnegative(),
    status: z.string(),
    method: z.enum(['CASH', 'CARD', 'TOSS_PAY']),
    approvedAt: serverTime.nullable(),
  })
  .transform((raw): Payment => ({
    id: raw.paymentId,
    tripId: raw.tripId,
    amount: raw.amount,
    stage: STAGE[raw.status] ?? 'unknown',
    method: METHOD[raw.method],
    isInProgress: raw.status === 'IN_PROCESS',
    lastTryFailed: raw.status === 'FAILED',
    paidAt: raw.approvedAt,
  }));

/** 서버는 예전 화면의 주소를 준다. 그 주소로 이동하지 않고 필요한 값만 꺼낸다. */
const orderSchema = z
  .object({ checkoutUrl: z.string() })
  .transform(({ checkoutUrl }): unknown =>
    Object.fromEntries(new URLSearchParams(checkoutUrl.split('?')[1])),
  )
  .pipe(
    z.object({
      orderId: z.string().min(1),
      customerKey: z.string().min(1),
      amount: z.coerce.number().int().positive(),
    }),
  );

export interface PaymentApi {
  /** 운행이 끝난 뒤 결제가 만들어지기까지 몇 초 걸린다. 그동안은 null이다. */
  ofTrip(tripId: string): Promise<Payment | null>;
  /** 결제를 시작한 상태로 바꾸고 결제창에 넘길 값을 받는다. */
  prepare(tripId: string): Promise<CheckoutOrder>;
  confirm(checkout: ApprovedCheckout, idempotencyKey: string): Promise<void>;
  /** 기사가 결제 방법을 바꾼다. 같은 방법으로 바꾸면 서버가 거절한다. */
  changeMethod(paymentId: string, method: PaymentMethod): Promise<void>;
  /** 기사가 현금이나 카드로 직접 받았다고 알린다. */
  confirmDirect(paymentId: string): Promise<void>;
}

export function createPaymentApi(api: ApiClient): PaymentApi {
  return {
    async ofTrip(tripId) {
      try {
        return await api.request(`/api/v1/payments/trip/${encodeURIComponent(tripId)}/payment`, {
          schema: paymentSchema,
        });
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    prepare: (tripId) =>
      api.request(`/api/v1/payments/tosspay/ready?tripId=${encodeURIComponent(tripId)}`, {
        schema: orderSchema,
        envelope: 'bare',
      }),
    async confirm({ paymentKey, orderId, amount }, idempotencyKey) {
      await api.request('/api/v1/payments/tosspay/confirm', {
        method: 'POST',
        body: { paymentKey, orderId, amount },
        idempotencyKey,
        schema: z.unknown(),
      });
    },
    async changeMethod(paymentId, method) {
      await api.request('/api/v1/payments/method', {
        method: 'PUT',
        body: { paymentId, method: SERVER_METHOD[method] },
        schema: z.unknown(),
      });
    },
    async confirmDirect(paymentId) {
      await api.request(`/api/v1/payments/driver/${encodeURIComponent(paymentId)}/confirm`, {
        method: 'PUT',
        schema: z.unknown(),
      });
    },
  };
}
