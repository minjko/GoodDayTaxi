import { DriverSummary } from '@/features/account';
import { formatWon } from '@/features/payment';
import { CardAction, CardLink } from '@/shared/ui/CardLink';
import { Icon } from '@/shared/ui/Icon';
import type { Ride } from '../ride';
import { passengerTitle } from './passengerSteps';
import styles from './RideCard.module.css';

/** 승객 홈에서 지금 이용을 한눈에 보여 주는 카드. 자세한 내용은 눌러서 본다. */
export function RideCard({ ride, to }: { ride: Ride; to: string }) {
  const driverId = ride.phase === 'ready' || ride.phase === 'driving' ? ride.trip.driverId : null;
  return (
    <CardLink to={to}>
      <strong className={styles.title}>{passengerTitle(ride)}</strong>
      {driverId && <DriverSummary driverId={driverId} />}
      {ride.phase === 'paying' && (
        <span className={styles.amount}>{formatWon(ride.payment.amount)}</span>
      )}
      {'route' in ride && (
        <span className={styles.destination}>
          <span>{ride.route.destination}</span>
          <Icon name="forward" size={20} />
        </span>
      )}
      {ride.phase === 'paying' && <CardAction>결제하기</CardAction>}
    </CardLink>
  );
}
