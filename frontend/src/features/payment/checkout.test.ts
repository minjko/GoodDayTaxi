import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/apiError';
import { createTabStore } from '@/shared/platform/textStore';
import { createCheckout } from './checkout';
import type { Payment } from './model/payment';

const approved = { paymentKey: 'k1', orderId: 'order-t1', amount: 7940 };
const payment: Payment = {
  id: 'p1',
  tripId: 't1',
  amount: 7940,
  stage: 'unpaid',
  method: 'toss',
  isInProgress: true,
  lastTryFailed: false,
  paidAt: null,
};

describe('결제 확정', () => {
  const send = vi.fn<(checkout: unknown, key: string) => Promise<void>>();
  let count = 0;
  /** 새로고침하면 새로 만들어지지만 탭 보관소는 남는다. */
  const open = () => createCheckout({ confirm: send }, createTabStore('c'), () => `key-${++count}`);

  beforeEach(() => {
    count = 0;
    send.mockReset().mockResolvedValue();
  });

  it('응답을 못 받으면 새로고침한 뒤에도 같은 키로 다시 보낸다', async () => {
    send.mockRejectedValueOnce(new ApiError('timeout'));
    const first = open();
    first.remember(approved);
    await expect(first.confirm(payment)).rejects.toThrow();

    const reloaded = open();
    expect(reloaded.isWaiting(payment)).toBe(true);
    await reloaded.confirm(payment);
    expect(send.mock.calls).toEqual([
      [approved, 'key-1'],
      [approved, 'key-1'],
    ]);
    expect(reloaded.isWaiting(payment)).toBe(false);
  });

  it('새 승인에는 새 키를 쓴다', async () => {
    const checkout = open();
    checkout.remember(approved);
    await checkout.confirm(payment);
    checkout.remember({ ...approved, paymentKey: 'k2' });
    await checkout.confirm(payment);
    expect(send.mock.calls.map(([, key]) => key)).toEqual(['key-1', 'key-2']);
  });

  it('동시에 두 번 불러도 한 번만 보낸다', async () => {
    const checkout = open();
    checkout.remember(approved);
    await Promise.all([checkout.confirm(payment), checkout.confirm(payment)]);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['토스가 거절함', new ApiError('server', { status: 502, code: 'PAY033' }), false],
    ['서버가 거절함', new ApiError('rejected', { status: 409, code: 'PAY026' }), false],
    ['같은 요청을 처리하는 중', new ApiError('rejected', { status: 409, code: 'PAY029' }), true],
    ['서버 내부 오류', new ApiError('server', { status: 500 }), true],
    ['연결이 끊김', new ApiError('network'), true],
  ])('%s: 승인을 남기는지 정한다', async (_, error, isKept) => {
    send.mockRejectedValue(error);
    const checkout = open();
    checkout.remember(approved);
    await expect(checkout.confirm(payment)).rejects.toBeInstanceOf(ApiError);
    expect(checkout.isWaiting(payment)).toBe(isKept);
  });

  it('금액이 요금과 다르면 보내지 않는다', async () => {
    const checkout = open();
    checkout.remember({ ...approved, amount: 100 });
    await expect(checkout.confirm(payment)).rejects.toThrow('결제 정보가 맞지 않아요');
    expect(send).not.toHaveBeenCalled();
  });

  it('다른 운행이거나 결과가 정해진 결제에는 쓰지 않는다', async () => {
    const checkout = open();
    checkout.remember(approved);
    expect(checkout.isWaiting({ ...payment, tripId: 't2' })).toBe(false);
    await checkout.confirm({ ...payment, isInProgress: false });
    expect(send).not.toHaveBeenCalled();
  });
});
