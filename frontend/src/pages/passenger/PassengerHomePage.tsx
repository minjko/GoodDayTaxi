import { useProfile } from '@/features/account';
import type { RecentPlace } from '@/features/dispatch';
import { isLive, RideCard, RideStatus, useRecentPlaces, useRide } from '@/flows/ride';
import { formatDay } from '@/shared/format/date';
import { CardAction, CardLink } from '@/shared/ui/CardLink';
import { Icon } from '@/shared/ui/Icon';
import { TaxiArt } from '@/shared/ui/TaxiArt';
import { PATH } from '../paths';
import type { CallPageState } from './CallPage';
import styles from './PassengerHomePage.module.css';
import { PassengerTabs } from './PassengerTabs';

/** 카드를 모아 둔 홈. 카드를 누르면 그 정보만 보는 화면으로 간다. */
export function PassengerHomePage() {
  const { data: profile } = useProfile();
  const [recent] = useRecentPlaces();
  const { data: ride } = useRide('passenger');
  return (
    <div className={styles.page}>
      <main>
        <header className={styles.hero}>
          <span className={styles.brand}>굿데이택시</span>
          <h1>
            {profile && `${profile.name}님,\n`}
            {ride && isLive(ride) ? '택시를 이용하고 있어요' : '오늘은 어디로 가세요?'}
          </h1>
          <TaxiArt className={styles.taxi} />
        </header>
        <div className={styles.cards}>
          <RideStatus side="passenger">
            {(current) =>
              isLive(current) ? (
                <RideCard ride={current} to={PATH.passengerRide} />
              ) : (
                <CardLink to={PATH.passengerCall}>
                  <span>
                    <span className={styles.label}>도착지</span>
                    <strong className={styles.question}>어디로 갈까요?</strong>
                  </span>
                  <CardAction>택시 부르기</CardAction>
                </CardLink>
              )
            }
          </RideStatus>
          {ride && !isLive(ride) && recent && <RecentCard place={recent} />}
        </div>
      </main>
      <PassengerTabs />
    </div>
  );
}

/** 누르면 같은 곳을 도착지로 채운 호출 화면으로 간다. 주소는 주소 표시줄에 남기지 않는다. */
function RecentCard({ place }: { place: RecentPlace }) {
  return (
    <CardLink
      to={PATH.passengerCall}
      state={{ destination: place.address } satisfies CallPageState}
    >
      <span className={styles.recent}>
        <span>
          <span className={styles.label}>최근에 간 곳 {formatDay(place.date)}</span>
          <strong>{place.address}</strong>
        </span>
        <Icon name="forward" size={20} />
      </span>
    </CardLink>
  );
}
