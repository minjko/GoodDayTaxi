import type { ReactNode } from 'react';
import styles from './Actions.module.css';

/** 화면에서 할 일. 엄지가 닿는 아래쪽에 모은다. */
export function Actions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}
