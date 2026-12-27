import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import styles from './CardLink.module.css';

interface CardLinkProps extends Pick<LinkProps, 'to' | 'state'> {
  children: ReactNode;
}

/** 누르면 자세한 화면으로 가는 흰 카드. 색이 있는 바탕 위에 놓는다. */
export function CardLink({ children, ...link }: CardLinkProps) {
  return (
    <Link {...link} className={styles.card}>
      {children}
    </Link>
  );
}

/** 카드 안에서 버튼처럼 보이는 글자. 눌리는 것은 카드 전체다. */
export function CardAction({ quiet = false, children }: { quiet?: boolean; children: ReactNode }) {
  return <span className={quiet ? `${styles.action} ${styles.quiet}` : styles.action}>{children}</span>;
}
