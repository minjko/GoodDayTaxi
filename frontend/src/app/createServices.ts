import { QueryClient } from '@tanstack/react-query';
import { createAccountApi, type AccountApi } from '@/features/account';
import { createAuthApi, createSession, type Session } from '@/features/auth';
import { createDispatchApi } from '@/features/dispatch';
import { createCheckout, createPaymentApi } from '@/features/payment';
import { createTripApi } from '@/features/trip';
import type { RideServices } from '@/flows/ride';
import { ApiError } from '@/shared/api/apiError';
import { createApiClient } from '@/shared/api/client';
import type { AppConfig } from '@/shared/config';
import type { PaymentWidget } from '@/shared/platform/paymentWidget';
import { createTabStore } from '@/shared/platform/textStore';

export interface Services {
  session: Session;
  queryClient: QueryClient;
  account: AccountApi;
  ride: RideServices;
}

/**
 * 부품을 연결하는 유일한 곳이다. 백엔드의 스프링 설정 클래스와 같은 역할을 한다.
 * 로그인과 재발급에는 토큰을 붙이지 않는 클라이언트를 써서 재발급이 재발급을 부르는 일을 막는다.
 */
export function createServices(
  { apiBaseUrl }: Pick<AppConfig, 'apiBaseUrl'>,
  paymentWidget: PaymentWidget | null,
): Services {
  const publicApi = createApiClient({ baseUrl: apiBaseUrl });
  const session = createSession(createAuthApi(publicApi), createTabStore('gooddaytaxi.session'));
  const api = createApiClient({ baseUrl: apiBaseUrl, tokens: session });
  const payment = createPaymentApi(api);
  const checkout = createCheckout(payment, createTabStore('gooddaytaxi.checkout'), () =>
    crypto.randomUUID(),
  );
  const queryClient = createQueryClient();

  // 로그아웃하거나 로그인이 끝나면 앞사람의 이용 내역과 결제 정보를 남기지 않는다.
  session.subscribe(() => {
    if (session.getState().status !== 'guest') return;
    queryClient.clear();
    checkout.forget();
  });

  return {
    session,
    queryClient,
    account: createAccountApi(api),
    ride: {
      dispatch: createDispatchApi(api),
      trip: createTripApi(api),
      payment,
      checkout,
      paymentWidget,
    },
  };
}

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // 조회는 여러 번 보내도 안전하므로 연결 문제일 때만 다시 시도한다.
        retry: (count, error) =>
          count < 2 && error instanceof ApiError && ['network', 'timeout'].includes(error.kind),
        networkMode: 'always',
      },
      // 호출이나 결제를 저절로 다시 보내면 두 번 처리될 수 있다.
      mutations: { retry: false, networkMode: 'always' },
    },
  });
}
