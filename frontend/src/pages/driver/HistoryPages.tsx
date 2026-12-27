import { useParams } from 'react-router';
import { HistoryList, PastRideDetail } from '@/flows/ride';
import { Screen } from '@/shared/ui/Screen';
import { driverPastRidePath, PATH } from '../paths';
import { DriverTabs } from './DriverTabs';

export function DriverHistoryPage() {
  return (
    <Screen title="지난 운행이에요" backTo={PATH.driverHome} tabs={<DriverTabs />}>
      <HistoryList
        side="driver"
        show="rides"
        emptyText="아직 운행한 기록이 없어요."
        linkTo={driverPastRidePath}
      />
    </Screen>
  );
}

export function DriverPaymentsPage() {
  return (
    <Screen title="운행마다 받은 요금이에요" backTo={PATH.driverHome} tabs={<DriverTabs />}>
      <HistoryList
        side="driver"
        show="payments"
        emptyText="아직 받은 요금이 없어요."
        linkTo={driverPastRidePath}
      />
    </Screen>
  );
}

export function DriverPastRidePage() {
  const { tripId = '' } = useParams();
  return (
    <Screen backTo={PATH.driverHistory}>
      <PastRideDetail side="driver" tripId={tripId} />
    </Screen>
  );
}
