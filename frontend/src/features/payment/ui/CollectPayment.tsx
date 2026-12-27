import { useState } from 'react';
import { Actions } from '@/shared/ui/Actions';
import { Button } from '@/shared/ui/Button';
import { Notice } from '@/shared/ui/Notice';
import { RadioGroup } from '@/shared/ui/RadioGroup';
import { formatWon } from '../model/money';
import { METHOD_LABEL, type Payment, type PaymentMethod } from '../model/payment';

const OPTIONS: readonly { value: PaymentMethod; label: string }[] = [
  { value: 'cash', label: '현금' },
  { value: 'card', label: '카드' },
  { value: 'toss', label: '승객 앱에서 토스로 결제' },
];

interface CollectPaymentProps {
  payment: Payment;
  pending: boolean;
  error: string | undefined;
  onCollect: (method: PaymentMethod) => void;
  /** 앱 결제를 기다리지 않고 다음 콜을 받을 수 있는 화면에서만 넘긴다. */
  onNextCall?: () => void;
}

/** 기사가 요금을 받는 화면. 서버는 결제를 늘 카드로 만들어 두므로, 카드도 기사가 직접 골라야 한다. */
export function CollectPayment({
  payment,
  pending,
  error,
  onCollect,
  onNextCall,
}: CollectPaymentProps) {
  const [picked, setPicked] = useState<PaymentMethod | null>(
    payment.method === 'card' ? null : payment.method,
  );
  const [isMissing, setIsMissing] = useState(false);
  const isWaitingForApp = payment.method === 'toss' && picked === 'toss';

  function collect() {
    setIsMissing(!picked);
    if (picked) onCollect(picked);
  }

  return (
    <>
      <RadioGroup
        label="결제 방법"
        options={OPTIONS}
        value={picked}
        onChange={(method) => {
          setPicked(method);
          setIsMissing(false);
        }}
        error={isMissing ? '결제 방법을 골라 주세요.' : undefined}
      />
      <Actions>
        <Notice>{error}</Notice>
        {isWaitingForApp ? (
          <>
            <p>
              승객이 앱에서 결제하고 있어요.
              {onNextCall && ' 기다리지 않고 다음 콜을 받아도 돼요.'}
            </p>
            {onNextCall && (
              <Button variant="quiet" onClick={onNextCall}>
                다음 콜 받기
              </Button>
            )}
          </>
        ) : (
          <Button large pending={pending} onClick={collect}>
            {picked === 'toss'
              ? '승객 앱으로 결제 요청'
              : picked
                ? `${METHOD_LABEL[picked]} ${formatWon(payment.amount)} 받았어요`
                : '결제 방법을 골라 주세요'}
          </Button>
        )}
      </Actions>
    </>
  );
}
