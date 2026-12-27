import type { ReactNode } from 'react';
import { formatPlate, useSetOnline } from '@/features/account';
import { errorMessage } from '@/shared/api/errorMessage';
import { Notice } from '@/shared/ui/Notice';
import { TaxiArt } from '@/shared/ui/TaxiArt';
import { LogoutButton } from '../LogoutButton';
import styles from './DriverShell.module.css';
import { useMe, useMyId } from './useMe';

/** 기사 홈의 틀. 폰에서는 위쪽 띠, 태블릿에서는 왼쪽 기둥에 기사와 지금 상태를 둔다. */
export function DriverShell({ children }: { children: ReactNode }) {
  const { data: me } = useMe();
  const setOnline = useSetOnline(useMyId());
  return (
    <div className={styles.page}>
      <header className={styles.side}>
        <span className={styles.brand}>굿데이택시 기사</span>
        <TaxiArt className={styles.taxi} />
        {me && (
          <>
            <div>
              <p className={styles.name}>{me.name} 기사님</p>
              <p className={styles.vehicle}>
                {formatPlate(me.vehicle.plate)} {me.vehicle.color} {me.vehicle.model}
              </p>
              <strong role="status" className={styles.status}>
                {me.isOnline ? '콜 받는 중' : '쉬는 중'}
              </strong>
            </div>
            <button
              type="button"
              className={styles.toggle}
              disabled={setOnline.isPending}
              onClick={() => setOnline.mutate(!me.isOnline)}
            >
              {me.isOnline ? '쉬기' : '콜 받기'}
            </button>
          </>
        )}
      </header>
      <main className={styles.content}>
        <Notice>{errorMessage(setOnline.error)}</Notice>
        {children}
        <div className={styles.logout}>
          <LogoutButton />
        </div>
      </main>
    </div>
  );
}
