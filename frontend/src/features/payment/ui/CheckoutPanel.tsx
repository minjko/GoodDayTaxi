import { useEffect, useId, useRef, useState } from 'react';
import type { OpenedWidget, PaymentWidget } from '@/shared/platform/paymentWidget';
import { Button } from '@/shared/ui/Button';
import { Notice } from '@/shared/ui/Notice';
import { Stack } from '@/shared/ui/Stack';
import type { CheckoutOrder } from '../model/payment';

interface CheckoutPanelProps {
  widget: PaymentWidget;
  order: CheckoutOrder;
  payLabel: string;
}

/** 결제 회사가 그리는 결제 수단과 약관을 담는다. 카드 번호는 우리 화면을 지나지 않는다. */
export function CheckoutPanel({ widget, order, payLabel }: CheckoutPanelProps) {
  const id = useId().replace(/[^\w-]/g, '');
  const methodsRef = useRef<HTMLDivElement>(null);
  const agreementRef = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState<OpenedWidget | null>(null);
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState<string>();
  /** 불러오지 못했을 때 늘려서 다시 연다. */
  const [attempt, setAttempt] = useState(0);
  const { customerKey, amount, orderId } = order;

  useEffect(() => {
    const methods = methodsRef.current;
    const agreement = agreementRef.current;
    if (!methods || !agreement) return;
    let left = false;
    const opening = widget.open({ customerKey, amount, methods, agreement });
    opening.then(
      (value) => {
        if (!left) setOpened(value);
      },
      () => {
        if (!left) setMessage('결제 화면을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.');
      },
    );
    return () => {
      left = true;
      opening.then((value) => value.close()).catch(() => undefined);
    };
  }, [widget, customerKey, amount, attempt]);

  async function pay(target: OpenedWidget) {
    setPaying(true);
    setMessage(undefined);
    try {
      await target.pay({ orderId, orderName: '굿데이택시 운행 요금' });
    } catch {
      setMessage('결제를 시작하지 못했어요. 결제 수단과 약관을 확인해 주세요.');
    } finally {
      setPaying(false);
    }
  }

  return (
    <Stack>
      <div id={`methods-${id}`} ref={methodsRef} />
      <div id={`agreement-${id}`} ref={agreementRef} />
      <Notice>{message}</Notice>
      {opened ? (
        <Button pending={paying} onClick={() => void pay(opened)}>
          {payLabel}
        </Button>
      ) : message ? (
        <Button
          variant="quiet"
          onClick={() => {
            setMessage(undefined);
            setAttempt((count) => count + 1);
          }}
        >
          다시 불러오기
        </Button>
      ) : (
        <p role="status">결제 화면을 불러오고 있어요.</p>
      )}
    </Stack>
  );
}
