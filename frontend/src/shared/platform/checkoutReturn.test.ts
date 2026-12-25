import { afterEach, describe, expect, it } from 'vitest';
import { takeCheckoutReturn } from './checkoutReturn';

describe('결제창에서 돌아온 주소', () => {
  afterEach(() => history.replaceState(null, '', '/'));
  const take = (search: string) => {
    history.replaceState(null, '', `/app/${search}`);
    return takeCheckoutReturn();
  };

  it('승인 결과를 꺼내고 주소에서 지운다', () => {
    expect(take('?payment=approved&paymentKey=k1&orderId=order-t1&amount=7940')).toEqual({
      result: 'approved',
      paymentKey: 'k1',
      orderId: 'order-t1',
      amount: 7940,
    });
    expect(location.pathname + location.search).toBe('/app/');
  });

  it.each([
    '?payment=failed&code=X&message=%EC%A0%84%ED%99%94%ED%95%98%EC%84%B8%EC%9A%94',
    '?payment=approved&orderId=order-t1&amount=7940',
    '?payment=approved&paymentKey=k1&orderId=order-t1&amount=-1',
  ])('실패이거나 값이 모자라면 문구 없이 실패로만 알린다: %s', (search) => {
    expect(take(search)).toEqual({ result: 'failed' });
    expect(location.search).toBe('');
  });

  it('평소에는 아무 일도 하지 않는다', () => {
    expect(take('')).toBeNull();
  });
});
