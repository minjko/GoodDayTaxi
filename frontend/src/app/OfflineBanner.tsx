import { useSyncExternalStore } from 'react';
import { network } from '@/shared/platform/network';
import styles from './OfflineBanner.module.css';

/** 어느 화면에 있든 인터넷이 끊긴 것을 알린다. */
export function OfflineBanner() {
  const isOnline = useSyncExternalStore(network.subscribe, network.isOnline);
  return (
    <div role="status">
      {!isOnline && <p className={styles.banner}>인터넷에 연결되어 있지 않아요.</p>}
    </div>
  );
}
