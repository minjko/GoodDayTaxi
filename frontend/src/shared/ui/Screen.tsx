import type { ReactNode } from 'react';
import { Link } from 'react-router';
import styles from './Screen.module.css';

interface ScreenProps {
  title: string;
  /** 있으면 제목 위에 돌아가는 버튼을 보여 준다. */
  backTo?: string;
  children: ReactNode;
}

/** 로그인한 뒤의 모든 화면이 쓰는 틀 */
export function Screen({ title, backTo, children }: ScreenProps) {
  return (
    <main className={styles.screen}>
      {backTo && (
        <Link to={backTo} className={styles.back}>
          뒤로
        </Link>
      )}
      <h1>{title}</h1>
      {children}
    </main>
  );
}
