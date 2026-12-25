import type { ReactNode } from 'react';
import styles from './CenterMessage.module.css';

/** 불러오는 중, 오류, 빈 화면처럼 한 가지 안내만 보여 주는 화면이다. */
export function CenterMessage({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <main className={styles.page}>
      <h1>{title}</h1>
      {children}
    </main>
  );
}
