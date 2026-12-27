import { useParams } from 'react-router';
import { HistoryList, PastRideDetail } from '@/flows/ride';
import { Screen } from '@/shared/ui/Screen';
import { passengerPastRidePath, PATH } from '../paths';
import { PassengerTabs } from './PassengerTabs';

export function PassengerHistoryPage() {
  return (
    <Screen title={'지금까지\n이렇게 다녔어요'} tabs={<PassengerTabs />}>
      <HistoryList
        side="passenger"
        show="rides"
        emptyText="아직 이용한 택시가 없어요."
        linkTo={passengerPastRidePath}
      />
    </Screen>
  );
}

export function PassengerPaymentsPage() {
  return (
    <Screen title={'지금까지\n결제한 내역이에요'} tabs={<PassengerTabs />}>
      <HistoryList
        side="passenger"
        show="payments"
        emptyText="아직 결제한 내역이 없어요."
        linkTo={passengerPastRidePath}
      />
    </Screen>
  );
}

export function PassengerPastRidePage() {
  const { tripId = '' } = useParams();
  return (
    <Screen backTo={PATH.passengerHistory}>
      <PastRideDetail side="passenger" tripId={tripId} />
    </Screen>
  );
}
