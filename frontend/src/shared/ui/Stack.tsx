import type { ReactNode } from 'react';
import styles from './Stack.module.css';

/** 문구와 버튼을 같은 간격으로 쌓는다. */
export function Stack({ children }: { children: ReactNode }) {
  return <div className={styles.stack}>{children}</div>;
}
