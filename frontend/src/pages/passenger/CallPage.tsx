import { Navigate, useNavigate } from 'react-router';
import { CallForm } from '@/features/dispatch';
import { isLive, RideStatus, useRequestCall } from '@/flows/ride';
import { errorMessage } from '@/shared/api/errorMessage';
import { Screen } from '@/shared/ui/Screen';
import { PATH } from '../paths';

export function CallPage() {
  const navigate = useNavigate();
  const request = useRequestCall();
  return (
    <Screen title="어디로 갈까요?" backTo={PATH.passengerHome}>
      <RideStatus side="passenger">
        {(ride) =>
          // 서버는 중복 호출을 막지 않는다. 진행 중인 이용이 있으면 새로 부르지 못하게 한다.
          isLive(ride) ? (
            <Navigate to={PATH.passengerRide} replace />
          ) : (
            <CallForm
              pending={request.isPending}
              error={errorMessage(request.error)}
              onSubmit={(call) =>
                request.mutate(call, {
                  onSuccess: () => void navigate(PATH.passengerRide, { replace: true }),
                })
              }
            />
          )
        }
      </RideStatus>
    </Screen>
  );
}
