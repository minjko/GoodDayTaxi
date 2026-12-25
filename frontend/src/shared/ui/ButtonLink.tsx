import { Link, type LinkProps } from 'react-router';
import styles from './Button.module.css';

/** 버튼처럼 보이지만 다른 화면으로 가는 링크 */
export function ButtonLink(props: Omit<LinkProps, 'className'>) {
  return <Link {...props} className={`${styles.button} ${styles.primary} ${styles.link}`} />;
}
