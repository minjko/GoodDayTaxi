import { Link } from 'react-router';
import { formatWon, METHOD_LABEL, STAGE_LABEL } from '@/features/payment';
import { formatDay } from '@/shared/format/date';
import { Button } from '@/shared/ui/Button';
import { Loadable } from '@/shared/ui/Loadable';
import type { PastRide } from '../history';
import { useHistory } from '../useRide';
import styles from './HistoryList.module.css';

interface HistoryListProps {
  side: 'passenger' | 'driver';
  /** rides는 모든 이용, payments는 결제가 있는 이용만 보여 준다. */
  show: 'rides' | 'payments';
  emptyText: string;
  linkTo: (tripId: string) => string;
}

export function HistoryList({ side, show, emptyText, linkTo }: HistoryListProps) {
  const history = useHistory(side);
  return (
    <Loadable query={history}>
      {(all) => {
        const rides = show === 'payments' ? all.filter(({ payment }) => payment) : all;
        return (
          <>
            {rides.length > 0 ? (
              <ul className={styles.list}>
                {rides.map((ride) => (
                  <li key={ride.trip.id}>
                    <Link to={linkTo(ride.trip.id)} className={styles.row}>
                      <Row ride={ride} show={show} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              !history.hasNextPage && <p>{emptyText}</p>
            )}
            {history.hasNextPage && (
              <Button
                variant="quiet"
                pending={history.isFetchingNextPage}
                onClick={() => void history.fetchNextPage()}
              >
                더 보기
              </Button>
            )}
          </>
        );
      }}
    </Loadable>
  );
}

function Row({ ride: { trip, payment }, show }: { ride: PastRide; show: 'rides' | 'payments' }) {
  const day = formatDay(trip.startedAt);
  return (
    <>
      <span className={styles.main}>
        <span className={styles.caption}>
          {show === 'payments' && payment?.stage === 'paid' ? `${day} ${METHOD_LABEL[payment.method]}` : day}
        </span>
        <strong>{trip.destination}</strong>
      </span>
      <span className={styles.side}>
        {payment && <strong>{formatWon(payment.amount)}</strong>}
        <span className={payment?.stage === 'unpaid' ? styles.unpaid : styles.caption}>
          {payment ? STAGE_LABEL[payment.stage] : trip.stage === 'canceled' ? '운행 취소' : ''}
        </span>
      </span>
    </>
  );
}
