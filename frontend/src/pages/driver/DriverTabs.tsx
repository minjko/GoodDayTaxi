import { CardLink } from '@/shared/ui/CardLink';
import { Icon } from '@/shared/ui/Icon';
import { TabBar, type Tab } from '@/shared/ui/TabBar';
import { PATH } from '../paths';
import styles from './DriverTabs.module.css';

const MENU: readonly (Tab & { detail: string })[] = [
  {
    to: PATH.driverHistory,
    label: '운행 내역',
    icon: 'list',
    detail: '지난 운행 보기',
  },
  {
    to: PATH.driverPayments,
    label: '결제 내역',
    icon: 'card',
    detail: '받은 요금 확인',
  },
  {
    to: PATH.driverMe,
    label: '내 정보',
    icon: 'person',
    detail: '차량 정보 바꾸기',
  },
];
const TABS: readonly Tab[] = [{ to: PATH.driverHome, label: '홈', icon: 'home' }, ...MENU];

/** 폰에서 쓰는 아래쪽 메뉴. 태블릿에서는 홈의 카드로 대신한다. */
export function DriverTabs() {
  return (
    <div className={styles.phone}>
      <TabBar label="기사 메뉴" tabs={TABS} />
    </div>
  );
}

/** 태블릿 홈의 메뉴 카드 */
export function DriverMenu() {
  return (
    <nav aria-label="기사 메뉴" className={styles.tablet}>
      {MENU.map(({ to, label, icon, detail }) => (
        <CardLink key={to} to={to}>
          <span className={styles.item}>
            <span className={styles.icon}>
              <Icon name={icon} />
            </span>
            <span>
              <strong className={styles.label}>{label}</strong>
              <span className={styles.detail}>{detail}</span>
            </span>
          </span>
        </CardLink>
      ))}
    </nav>
  );
}
