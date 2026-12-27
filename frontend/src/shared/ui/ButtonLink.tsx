import { Link, type LinkProps } from 'react-router';
import styles from './Button.module.css';

interface ButtonLinkProps extends Omit<LinkProps, 'className'> {
  variant?: 'primary' | 'quiet';
}

/** 버튼처럼 보이지만 다른 화면으로 가는 링크 */
export function ButtonLink({ variant = 'primary', ...link }: ButtonLinkProps) {
  return <Link {...link} className={`${styles.button} ${styles[variant]} ${styles.link}`} />;
}
