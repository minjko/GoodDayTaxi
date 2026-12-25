import { RETURN_PARAM } from './checkoutReturn';

/** 결제창 포트. 화면은 토스를 모른다. 결제 회사가 바뀌거나 앱으로 옮기면 어댑터만 바꾼다. */
export interface PaymentWidget {
  /** 결제 수단과 약관을 주어진 자리에 그린다. */
  open(options: OpenOptions): Promise<OpenedWidget>;
}

export interface OpenOptions {
  customerKey: string;
  amount: number;
  methods: HTMLElement;
  agreement: HTMLElement;
}

export interface OpenedWidget {
  /** 결제 회사 화면으로 넘어간다. 사용자가 창을 닫으면 'canceled'로 끝난다. */
  pay(order: { orderId: string; orderName: string }): Promise<'canceled'>;
  close(): Promise<void>;
}

interface TossWidgets {
  setAmount(amount: { currency: 'KRW'; value: number }): Promise<void>;
  renderPaymentMethods(options: { selector: string; variantKey: string }): Promise<TossPart>;
  renderAgreement(options: { selector: string; variantKey: string }): Promise<TossPart>;
  requestPayment(options: Record<string, string>): Promise<void>;
}
interface TossPart {
  destroy(): Promise<void>;
}
type TossPayments = (clientKey: string) => {
  widgets(options: { customerKey: string }): TossWidgets;
};

// 결제 회사가 정한 고정 주소다. csp.ts에도 같은 주소를 허용해 두었다.
// eslint-disable-next-line no-restricted-syntax
const SDK_URL = 'https://js.tosspayments.com/v2/standard';

let loading: Promise<TossPayments> | null = null;

/** 결제 화면을 열 때만 외부 스크립트를 불러온다. */
function loadSdk(): Promise<TossPayments> {
  loading ??= new Promise<TossPayments>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SDK_URL;
    script.onload = () => {
      const { TossPayments } = window as { TossPayments?: TossPayments };
      if (TossPayments) resolve(TossPayments);
      else reject(new Error('결제 모듈이 없다.'));
    };
    script.onerror = () => {
      script.remove();
      reject(new Error('결제 모듈을 불러오지 못했다.'));
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    loading = null;
    throw error;
  });
  return loading;
}

export function createTossWidget(clientKey: string, basePath: string): PaymentWidget {
  /** 토스는 한 페이지에 결제 화면을 하나만 허용한다. 앞의 것이 닫힐 때까지 다음 것은 기다린다. */
  let lastClosed: Promise<unknown> = Promise.resolve();

  async function draw({ customerKey, amount, methods, agreement }: OpenOptions) {
    const toss = await loadSdk();
    const widgets = toss(clientKey).widgets({ customerKey });
    await widgets.setAmount({ currency: 'KRW', value: amount });
    const parts = await Promise.all([
      widgets.renderPaymentMethods({ selector: `#${methods.id}`, variantKey: 'DEFAULT' }),
      widgets.renderAgreement({ selector: `#${agreement.id}`, variantKey: 'AGREEMENT' }),
    ]);
    return { widgets, parts };
  }

  return {
    async open(options) {
      const before = lastClosed;
      const { promise, resolve: markClosed } = Promise.withResolvers<undefined>();
      lastClosed = promise;
      await before;
      const { widgets, parts } = await draw(options).catch((error: unknown) => {
        markClosed(undefined);
        throw error;
      });
      const back = (result: string) => `${location.origin}${basePath}?${RETURN_PARAM}=${result}`;
      return {
        async pay({ orderId, orderName }) {
          try {
            await widgets.requestPayment({
              orderId,
              orderName,
              successUrl: back('approved'),
              failUrl: back('failed'),
            });
          } catch (error) {
            if ((error as { code?: string }).code !== 'USER_CANCEL') throw error;
          }
          return 'canceled';
        },
        async close() {
          await Promise.allSettled(parts.map((part) => part.destroy()));
          markClosed(undefined);
        },
      };
    },
  };
}
