import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { PATH } from '@/pages/paths';
import { config } from '@/shared/config';
import { takeCheckoutReturn } from '@/shared/platform/checkoutReturn';
import { createTossWidget } from '@/shared/platform/paymentWidget';
import '@/shared/theme';
import { AppProviders } from './AppProviders';
import { createServices } from './createServices';
import { createAppRouter } from './router';

const services = createServices(
  config,
  config.tossClientKey ? createTossWidget(config.tossClientKey, config.basePath) : null,
);

// 결제창은 앱을 떠났다가 돌아온다. 주소에 붙어 온 결과를 먼저 치우고 이용 상세에서 이어 간다.
const checkoutReturn = takeCheckoutReturn();
if (checkoutReturn?.result === 'approved') services.ride.checkout.remember(checkoutReturn);

void services.session.restore();

const router = createAppRouter(config);
if (checkoutReturn) void router.navigate(PATH.passengerRide, { replace: true });

const root = document.getElementById('root');
if (!root) throw new Error('index.html에 root 요소가 없다.');

createRoot(root).render(
  <StrictMode>
    <AppProviders services={services}>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
);
