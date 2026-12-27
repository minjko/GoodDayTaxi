import { TabBar } from '@/shared/ui/TabBar';
import { PATH } from '../paths';

export function PassengerTabs() {
  return (
    <TabBar
      label="승객 메뉴"
      tabs={[
        { to: PATH.passengerHome, label: '홈', icon: 'home' },
        { to: PATH.passengerHistory, label: '이용 내역', icon: 'list' },
        { to: PATH.passengerPayments, label: '결제', icon: 'card' },
        { to: PATH.passengerMe, label: '내 정보', icon: 'person' },
      ]}
    />
  );
}
