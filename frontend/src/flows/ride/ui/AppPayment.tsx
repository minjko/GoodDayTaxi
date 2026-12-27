import { useMutation } from '@tanstack/react-query';
import { useEffect } from 'react';
import { CheckoutPanel, formatWon, type Payment } from '@/features/payment';
import { errorMessage } from '@/shared/api/errorMessage';
import { Button } from '@/shared/ui/Button';
import { Notice } from '@/shared/ui/Notice';
import { useRideServices } from '../RideContext';
import { useConfirmCheckout } from '../useRide';

/** 승객이 아직 내지 않은 요금. 앱에서 낼 수 있는 것은 토스로 요청받은 결제뿐이다. */
export function PayFare({ payment }: { payment: Payment }) {
  return payment.method === 'toss' ? (
    <AppPayment payment={payment} />
  ) : (
    <p>현금이나 카드는 기사님께 직접 내 주세요. 앱에서 결제하려면 기사님께 말씀해 주세요.</p>
  );
}

/**
 * 승객 앱에서 하는 결제. 순서는 준비, 결제창, 확정이다.
 * 결제창에서 돌아오면 보관해 둔 승인이 있으므로 바로 확정부터 한다.
 */
function AppPayment({ payment }: { payment: Payment }) {
  const { checkout, paymentWidget, payment: api } = useRideServices();
  const confirm = useConfirmCheckout();
  const prepare = useMutation({ mutationFn: () => api.prepare(payment.tripId) });
  const { mutate: sendConfirm, isIdle } = confirm;
  const isWaiting = checkout.isWaiting(payment);

  useEffect(() => {
    if (isIdle && isWaiting) sendConfirm(payment);
  }, [isIdle, isWaiting, payment, sendConfirm]);

  if (!paymentWidget) return <Notice>지금은 앱에서 결제할 수 없어요. 기사님께 알려 주세요.</Notice>;

  if (confirm.isPending) return <p role="status">결제를 확인하고 있어요.</p>;

  // 승인은 받았지만 서버가 확정했는지 모른다. 새로 결제하면 두 번 낼 수 있어 다시 확인하게만 한다.
  if (isWaiting)
    return (
      <>
        <Notice>{errorMessage(confirm.error)}</Notice>
        <p>결제가 됐는지 아직 확인하지 못했어요. 새로 결제하지 말고 다시 확인해 주세요.</p>
        <Button onClick={() => confirm.mutate(payment)}>결제 다시 확인</Button>
      </>
    );

  return (
    <>
      <Notice>
        {errorMessage(confirm.error ?? prepare.error) ??
          (payment.lastTryFailed && '결제하지 못했어요. 다시 결제해 주세요.')}
      </Notice>
      {prepare.data ? (
        <CheckoutPanel
          widget={paymentWidget}
          order={prepare.data}
          payLabel={`${formatWon(prepare.data.amount)} 결제하기`}
        />
      ) : (
        <Button pending={prepare.isPending} onClick={() => prepare.mutate()}>
          토스로 결제하기
        </Button>
      )}
    </>
  );
}
