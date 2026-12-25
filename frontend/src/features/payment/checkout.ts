import { z } from 'zod';
import { ApiError } from '@/shared/api/apiError';
import type { TextStore } from '@/shared/platform/textStore';
import type { PaymentApi } from './api/paymentApi';
import type { ApprovedCheckout, Payment } from './model/payment';

/**
 * 결제창에서 승인받은 결제를 서버에 확정하는 일만 맡는다.
 * 확정 요청의 응답을 받지 못하면 결제가 됐는지 알 수 없다. 그래서 승인 결과와 멱등 키를 탭 보관소에 함께 두고,
 * 새로고침한 뒤에도 같은 키로 다시 보낸다. 서버가 거절했다고 확실히 답했을 때만 지운다.
 */
export interface Checkout {
  /** 결제창에서 돌아온 결과를 보관한다. */
  remember(approved: ApprovedCheckout): void;
  /** 이 결제에 확정을 기다리는 승인이 있는지. 서버가 이미 결과를 정했으면 false다. */
  isWaiting(payment: Payment): boolean;
  /** 보관한 승인을 확정한다. 이미 보내는 중이면 그 결과를 함께 기다린다. */
  confirm(payment: Payment): Promise<void>;
  forget(): void;
}

const pendingSchema = z.object({
  approved: z.object({ paymentKey: z.string(), orderId: z.string(), amount: z.number() }),
  idempotencyKey: z.string(),
});
type Pending = z.infer<typeof pendingSchema>;

/** 같은 요청이 처리되는 중이라는 답. 결과가 정해진 것이 아니므로 승인을 지우지 않는다. */
const STILL_PROCESSING = ['PAY029', 'PAY031'];
/** 상태 코드는 502지만 토스가 승인을 거절했다는 확실한 답이다. */
const REFUSED_BY_TOSS = 'PAY033';

function isFinal(error: unknown): boolean {
  if (!(error instanceof ApiError)) return false;
  return error.kind === 'rejected' && !STILL_PROCESSING.includes(error.code ?? '');
}

export function createCheckout(
  api: Pick<PaymentApi, 'confirm'>,
  store: TextStore,
  newKey: () => string,
): Checkout {
  let sending: Promise<void> | null = null;

  function read(): Pending | null {
    try {
      return pendingSchema.parse(JSON.parse(store.read() ?? 'null'));
    } catch {
      return null;
    }
  }

  /** 다른 운행의 승인이거나 서버가 결과를 정한 결제의 승인은 쓸 일이 없다. 확정하지 않으면 돈이 나가지 않는다. */
  function readFor(payment: Payment): Pending | null {
    const pending = read();
    const isUsable = payment.isInProgress && pending?.approved.orderId.endsWith(payment.tripId);
    return isUsable ? pending : null;
  }

  async function send({ approved, idempotencyKey }: Pending, payment: Payment) {
    // 결제창에서 승인한 금액이 요금과 다르면 보내지 않는다.
    if (approved.amount !== payment.amount) {
      store.clear();
      throw new ApiError('rejected', { message: '결제 정보가 맞지 않아요. 다시 결제해 주세요.' });
    }
    try {
      await api.confirm(approved, idempotencyKey);
      store.clear();
    } catch (cause) {
      const isRefused = cause instanceof ApiError && cause.code === REFUSED_BY_TOSS;
      const error = isRefused
        ? new ApiError('rejected', { message: '결제가 승인되지 않았어요. 다시 결제해 주세요.' })
        : cause;
      if (isFinal(error)) store.clear();
      throw error;
    }
  }

  return {
    remember(approved) {
      if (read()?.approved.paymentKey === approved.paymentKey) return;
      store.write(JSON.stringify({ approved, idempotencyKey: newKey() } satisfies Pending));
    },
    isWaiting: (payment) => readFor(payment) !== null,
    async confirm(payment) {
      if (sending) return sending;
      const pending = readFor(payment);
      if (!pending) return;
      sending = send(pending, payment).finally(() => {
        sending = null;
      });
      return sending;
    },
    forget: () => store.clear(),
  };
}
