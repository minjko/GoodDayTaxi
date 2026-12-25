import type { ReactNode } from 'react';
import styles from './Notice.module.css';

/** 화면을 읽어 주는 기능이 바뀐 문구를 알 수 있도록 빈 상태에서도 자리를 남긴다. */
export function Notice({ children }: { children?: ReactNode }) {
  return (
    <div role="alert" className={styles.live}>
      {children && <p className={styles.notice}>{children}</p>}
    </div>
  );
}
