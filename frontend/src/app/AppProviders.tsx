import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { SessionProvider } from '@/features/auth';
import { RideProvider } from '@/flows/ride';
import type { Services } from './createServices';

export function AppProviders({ services, children }: { services: Services; children: ReactNode }) {
  return (
    <SessionProvider session={services.session}>
      <QueryClientProvider client={services.queryClient}>
        <RideProvider services={services.ride}>{children}</RideProvider>
      </QueryClientProvider>
    </SessionProvider>
  );
}
