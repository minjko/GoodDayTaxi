import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from './Icon';
import styles from './Screen.module.css';

interface ScreenProps {
  /** 화면의 상태에 따라 제목이 바뀌면 비우고 children에서 h1을 그린다. */
  title?: string;
  /** 있으면 제목 위에 돌아가는 버튼을 보여 준다. */
  backTo?: string;
  /** 태블릿에서 가로로 넓게 쓴다. */
  wide?: boolean;
  /** 아래쪽 메뉴 */
  tabs?: ReactNode;
  children: ReactNode;
}

/** 한 가지 정보나 일만 다루는 화면의 틀 */
export function Screen({ title, backTo, wide = false, tabs, children }: ScreenProps) {
  return (
    <div className={styles.frame}>
      <main className={wide ? `${styles.screen} ${styles.wide}` : styles.screen}>
        {backTo && (
          <Link to={backTo} className={styles.back} aria-label="뒤로">
            <Icon name="back" />
          </Link>
        )}
        {title && <h1>{title}</h1>}
        {children}
      </main>
      {tabs}
    </div>
  );
}
