import { useSession } from '@/features/auth';
import { Button } from '@/shared/ui/Button';

export function LogoutButton() {
  const session = useSession();
  return (
    <Button variant="quiet" onClick={() => session.logout()}>
      로그아웃
    </Button>
  );
}
