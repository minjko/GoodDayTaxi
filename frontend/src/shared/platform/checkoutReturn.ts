/** 결제창에서 돌아왔을 때 주소에 붙어 온 결과를 꺼내고, 주소 표시줄과 방문 기록에서는 지운다. */
export type CheckoutReturn =
  | { result: 'approved'; paymentKey: string; orderId: string; amount: number }
  | { result: 'failed' };

export const RETURN_PARAM = 'payment';

export function takeCheckoutReturn(): CheckoutReturn | null {
  const url = new URL(location.href);
  const result = url.searchParams.get(RETURN_PARAM);
  if (!result) return null;

  const paymentKey = url.searchParams.get('paymentKey');
  const orderId = url.searchParams.get('orderId');
  const amount = Number(url.searchParams.get('amount'));
  url.search = '';
  history.replaceState(null, '', url);

  if (result === 'approved' && paymentKey && orderId && Number.isSafeInteger(amount) && amount > 0)
    return { result: 'approved', paymentKey, orderId, amount };
  // 주소에 적힌 실패 문구는 누구나 바꿀 수 있어 화면에 보여 주지 않는다.
  return { result: 'failed' };
}
