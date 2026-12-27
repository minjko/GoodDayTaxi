import { useMutation } from '@tanstack/react-query';
import { SignupForm, useAccountApi, type Signup } from '@/features/account';
import { useSession } from '@/features/auth';
import { errorMessage } from '@/shared/api/errorMessage';
import { Screen } from '@/shared/ui/Screen';
import { PATH } from '../paths';

export function SignupPage() {
  const account = useAccountApi();
  const session = useSession();
  /** 가입하면 바로 로그인한다. 로그인되면 주소 연결이 역할에 맞는 홈으로 보낸다. */
  const signup = useMutation({
    mutationFn: async (form: Signup) => {
      await account.signup(form);
      await session.login(form);
    },
  });
  return (
    <Screen title="처음 오셨네요" backTo={PATH.login}>
      <SignupForm
        pending={signup.isPending}
        error={errorMessage(signup.error)}
        onSubmit={(form) => signup.mutate(form)}
      />
    </Screen>
  );
}
