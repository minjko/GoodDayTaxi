import { NavLink } from 'react-router';
import { Icon, type IconName } from './Icon';
import styles from './TabBar.module.css';

export interface Tab {
  to: string;
  label: string;
  icon: IconName;
}

/** 화면 아래에 늘 있는 메뉴. 지금 있는 곳은 색과 굵기로, 화면을 읽어 주는 기능에는 aria-current로 알린다. */
export function TabBar({ label, tabs }: { label: string; tabs: readonly Tab[] }) {
  return (
    <nav aria-label={label} className={styles.bar}>
      {tabs.map(({ to, label: name, icon }) => (
        <NavLink key={to} to={to} end className={styles.tab ?? ''}>
          <Icon name={icon} />
          {name}
        </NavLink>
      ))}
    </nav>
  );
}
