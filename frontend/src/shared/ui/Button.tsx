import type { ComponentProps } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends Omit<ComponentProps<'button'>, 'className' | 'disabled'> {
  variant?: 'primary' | 'quiet';
  /** 처리하는 동안 다시 누르지 못하게 한다. */
  pending?: boolean;
}

export function Button({
  variant = 'primary',
  pending = false,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={`${styles.button} ${styles[variant]}`}
      disabled={pending}
      aria-busy={pending}
    />
  );
}
