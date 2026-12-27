import type { ComponentProps } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends Omit<ComponentProps<'button'>, 'className' | 'disabled'> {
  variant?: 'primary' | 'quiet';
  /** 처리하는 동안 다시 누르지 못하게 한다. */
  pending?: boolean;
  /** 태블릿에서 더 크게 그린다. 운전석에서 누르는 버튼에 쓴다. */
  large?: boolean;
}

export function Button({
  variant = 'primary',
  pending = false,
  large = false,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={`${styles.button} ${styles[variant]} ${large ? styles.large : ''}`}
      disabled={pending}
      aria-busy={pending}
    />
  );
}
