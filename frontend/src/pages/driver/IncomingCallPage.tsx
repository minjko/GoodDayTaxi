import { useNavigate, useParams } from 'react-router';
import { IncomingCallDetail } from '@/flows/ride';
import { Screen } from '@/shared/ui/Screen';
import { PATH } from '../paths';

export function IncomingCallPage() {
  const { callId = '' } = useParams();
  const navigate = useNavigate();
  return (
    <Screen title="콜 상세" backTo={PATH.driverHome}>
      <IncomingCallDetail
        callId={callId}
        onAnswered={() => void navigate(PATH.driverHome, { replace: true })}
      />
    </Screen>
  );
}
