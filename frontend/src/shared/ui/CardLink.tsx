import type { ReactNode } from 'react';
import { Link } from 'react-router';
import styles from './CardLink.module.css';

/** 누르면 자세한 화면으로 가는 카드 */
export function CardLink({
  to,
  title,
  strong = false,
  children,
}: {
  to: string;
  title: string;
  /** 지금 가장 먼저 봐야 하는 카드 하나에만 쓴다. */
  strong?: boolean;
  children?: ReactNode;
}) {
  return (
    <Link to={to} className={strong ? `${styles.card} ${styles.strong}` : styles.card}>
      <strong className={styles.title}>{title}</strong>
      {children}
    </Link>
  );
}
