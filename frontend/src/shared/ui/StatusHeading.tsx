import type { ReactNode } from 'react';
import styles from './StatusHeading.module.css';

/** 상태가 바뀌면 함께 바뀌는 제목. 화면을 읽어 주는 기능이 새 제목을 읽는다. */
export function StatusHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div role="status" className={styles.heading}>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
