import { CardLink } from '@/shared/ui/CardLink';
import { RouteInfo } from '@/shared/ui/RouteInfo';
import { Stack } from '@/shared/ui/Stack';
import type { IncomingCall } from '../model/dispatch';

export function IncomingCallList({
  calls,
  linkTo,
}: {
  calls: readonly IncomingCall[];
  linkTo: (call: IncomingCall) => string;
}) {
  return (
    <Stack>
      {calls.map((call) => (
        <CardLink key={call.id} to={linkTo(call)} title="새 콜">
          <RouteInfo pickup={call.pickup} destination={call.destination} />
        </CardLink>
      ))}
    </Stack>
  );
}
