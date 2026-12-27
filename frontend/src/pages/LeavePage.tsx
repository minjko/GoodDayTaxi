import { useMutation } from '@tanstack/react-query';
import { useAccountApi } from '@/features/account';
import { useSession } from '@/features/auth';
import { errorMessage } from '@/shared/api/errorMessage';
import { Actions } from '@/shared/ui/Actions';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Notice } from '@/shared/ui/Notice';
import { Screen } from '@/shared/ui/Screen';

/** 되돌릴 수 없는 일이라 따로 한 화면을 두어 한 번 더 묻는다. */
export function LeavePage({ mePath }: { mePath: string }) {
  const account = useAccountApi();
  const session = useSession();
  const leave = useMutation({
    mutationFn: () => account.leave(),
    onSuccess: () => session.logout(),
  });
  return (
    <Screen title={'굿데이택시를\n그만 쓰시겠어요?'} backTo={mePath}>
      <p>탈퇴하면 이 계정으로 다시 로그인할 수 없고, 되돌릴 수 없어요.</p>
      <Actions>
        <Notice>{errorMessage(leave.error)}</Notice>
        <ButtonLink to={mePath}>계속 쓸게요</ButtonLink>
        <Button variant="quiet" pending={leave.isPending} onClick={() => leave.mutate()}>
          탈퇴하기
        </Button>
      </Actions>
    </Screen>
  );
}
