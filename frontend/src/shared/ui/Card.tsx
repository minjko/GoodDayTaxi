import type { ReactNode } from 'react';
import styles from './Card.module.css';

/** 관련된 내용을 묶는 연한 칸. 누를 수 있으면 CardLink를 쓴다. */
export function Card({ children }: { children: ReactNode }) {
  return <div className={styles.card}>{children}</div>;
}
