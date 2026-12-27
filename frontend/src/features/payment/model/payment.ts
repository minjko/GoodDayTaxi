export type PaymentStage = 'unpaid' | 'paid' | 'refunded' | 'canceled' | 'unknown';

export const STAGE_LABEL: Record<PaymentStage, string> = {
  unpaid: '결제 대기',
  paid: '결제 완료',
  refunded: '환불 완료',
  canceled: '결제 취소',
  unknown: '확인 중',
};

export type PaymentMethod = 'cash' | 'card' | 'toss';

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: '현금',
  card: '카드',
  toss: '토스',
};

export interface Payment {
  id: string;
  tripId: string;
  amount: number;
  stage: PaymentStage;
  /** toss는 승객이 앱에서, 나머지는 기사에게 직접 낸다. */
  method: PaymentMethod;
  /** 승객이 결제창을 열었고 아직 결과가 정해지지 않았는지 */
  isInProgress: boolean;
  /** 직전 결제 시도가 실패했는지 */
  lastTryFailed: boolean;
  paidAt: Date | null;
}

/** 결제창을 여는 데 필요한 값. 금액은 서버가 정한 것만 쓴다. */
export interface CheckoutOrder {
  orderId: string;
  customerKey: string;
  amount: number;
}

/** 결제창에서 승인을 받고 돌아온 결과. 서버에 확정을 요청해야 결제가 끝난다. */
export interface ApprovedCheckout {
  paymentKey: string;
  orderId: string;
  amount: number;
}
