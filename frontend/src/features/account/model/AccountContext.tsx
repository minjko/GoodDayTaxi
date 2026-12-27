import { createContext, use, type ReactNode } from 'react';
import type { AccountApi } from '../api/accountApi';

const AccountContext = createContext<AccountApi | null>(null);

export function AccountProvider({ api, children }: { api: AccountApi; children: ReactNode }) {
  return <AccountContext value={api}>{children}</AccountContext>;
}

export function useAccountApi(): AccountApi {
  const api = use(AccountContext);
  if (!api) throw new Error('AccountProvider 안에서만 쓸 수 있다.');
  return api;
}
