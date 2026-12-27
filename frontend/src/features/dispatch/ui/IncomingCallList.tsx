import { formatTime } from '@/shared/format/date';
import { CardAction, CardLink } from '@/shared/ui/CardLink';
import { RouteInfo } from '@/shared/ui/RouteInfo';
import type { IncomingCall } from '../model/dispatch';
import styles from './IncomingCallList.module.css';

export function IncomingCallList({
  calls,
  linkTo,
}: {
  calls: readonly IncomingCall[];
  linkTo: (call: IncomingCall) => string;
}) {
  return (
    <ul className={styles.list}>
      {calls.map((call, index) => (
        <li key={call.id}>
          <CardLink to={linkTo(call)}>
            <RouteInfo pickup={call.pickup} destination={call.destination} />
            <p className={styles.time}>{formatTime(call.requestedAt)} 요청</p>
            {/* 가장 최근 콜 하나만 눈에 띄게 한다. */}
            <CardAction quiet={index > 0}>자세히 보기</CardAction>
          </CardLink>
        </li>
      ))}
    </ul>
  );
}
