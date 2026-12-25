import { isLive, RideStatus, type RidePhase } from '@/flows/ride';
import { CardLink } from '@/shared/ui/CardLink';
import { RouteInfo } from '@/shared/ui/RouteInfo';
import { Screen } from '@/shared/ui/Screen';
import { LogoutButton } from '../LogoutButton';
import { PATH } from '../paths';

const TITLE: Partial<Record<RidePhase, string>> = {
  searching: '기사님을 찾고 있어요',
  preparing: '곧 배정돼요',
  ready: '기사님이 배정됐어요',
  driving: '도착지로 가고 있어요',
  settling: '요금을 계산하고 있어요',
  paying: '요금을 결제해 주세요',
};

/** 카드를 모아 둔 홈. 카드를 누르면 그 정보만 보는 화면으로 간다. */
export function PassengerHomePage() {
  return (
    <Screen title="굿데이택시">
      <RideStatus side="passenger">
        {(ride) =>
          isLive(ride) ? (
            <CardLink
              strong
              to={PATH.passengerRide}
              title={TITLE[ride.phase] ?? '이용 상태를 확인하고 있어요'}
            >
              {'route' in ride && <RouteInfo {...ride.route} />}
            </CardLink>
          ) : (
            <CardLink strong to={PATH.passengerCall} title="택시 부르기">
              <span>출발지와 도착지를 알려 주세요.</span>
            </CardLink>
          )
        }
      </RideStatus>
      <LogoutButton />
    </Screen>
  );
}
