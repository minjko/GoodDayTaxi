import { useSession, type Role } from '@/features/auth';
import { Button } from '@/shared/ui/Button';
import { CenterMessage } from '@/shared/ui/CenterMessage';

const TITLE: Record<Role, string> = {
  PASSENGER: '승객으로 로그인했어요',
  DRIVER: '기사로 로그인했어요',
};

/** 로그인을 확인하는 임시 홈이다. 2단계에서 승객 홈과 기사 홈으로 나눈다. */
export function HomePage({ role }: { role: Role }) {
  const session = useSession();
  return (
    <CenterMessage title={TITLE[role]}>
      <p>홈 화면은 준비하고 있어요.</p>
      <Button variant="quiet" onClick={() => session.logout()}>
        로그아웃
      </Button>
    </CenterMessage>
  );
}
