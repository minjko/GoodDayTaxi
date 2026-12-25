import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useSession, useSessionState } from '@/features/auth';
import { PATH } from '@/pages/paths';
import { Button } from '@/shared/ui/Button';
import { CenterMessage } from '@/shared/ui/CenterMessage';
import { HOME_PATH, type AppRoute } from './routes';

/** access가 없으면 로그인 상태에 맞는 첫 화면으로 보낸다. */
export function AccessGuard({
  access,
  children,
}: {
  access?: AppRoute['access'];
  children?: ReactNode;
}) {
  const session = useSession();
  const state = useSessionState();

  switch (state.status) {
    case 'restoring':
      return (
        <CenterMessage title="굿데이택시">
          <p role="status">로그인을 확인하고 있어요.</p>
        </CenterMessage>
      );
    case 'unreachable':
      return (
        <CenterMessage title="서버에 연결하지 못했어요">
          <p>인터넷 연결을 확인하고 다시 시도해 주세요.</p>
          <Button onClick={() => void session.restore()}>다시 시도</Button>
          <Button variant="quiet" onClick={() => session.logout()}>
            로그아웃
          </Button>
        </CenterMessage>
      );
    case 'guest':
      return access === 'guest' ? children : <Navigate to={PATH.login} replace />;
    case 'signedIn': {
      const { role } = state.user;
      const allowed = access !== undefined && access !== 'guest' && access.includes(role);
      return allowed ? children : <Navigate to={HOME_PATH[role]} replace />;
    }
  }
}
