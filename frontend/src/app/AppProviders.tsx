import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { AccountProvider } from '@/features/account';
import { SessionProvider } from '@/features/auth';
import { RideProvider } from '@/flows/ride';
import type { Services } from './createServices';
import { OfflineBanner } from './OfflineBanner';

export function AppProviders({ services, children }: { services: Services; children: ReactNode }) {
  return (
    <SessionProvider session={services.session}>
      <QueryClientProvider client={services.queryClient}>
        <AccountProvider api={services.account}>
          <RideProvider services={services.ride}>
            <OfflineBanner />
            {children}
          </RideProvider>
        </AccountProvider>
      </QueryClientProvider>
    </SessionProvider>
  );
}
