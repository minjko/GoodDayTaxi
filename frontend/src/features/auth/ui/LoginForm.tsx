import { useRef, useState, type SubmitEvent } from 'react';
import { Button } from '@/shared/ui/Button';
import { Notice } from '@/shared/ui/Notice';
import { TextField } from '@/shared/ui/TextField';
import { loginErrorMessage, validateLogin, type LoginFieldErrors } from '../model/loginForm';
import { useSession } from '../model/SessionContext';
import styles from './LoginForm.module.css';

export function LoginForm({ notice }: { notice?: string | undefined }) {
  const session = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [message, setMessage] = useState(notice);
  const [pending, setPending] = useState(false);
  // 화면이 다시 그려지기 전에 두 번 눌러도 요청은 한 번만 보낸다.
  const sending = useRef(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  async function submit() {
    if (sending.current) return;
    const errors = validateLogin({ email, password });
    setFieldErrors(errors);
    if (errors.email) return emailRef.current?.focus();
    if (errors.password) return passwordRef.current?.focus();

    sending.current = true;
    setPending(true);
    setMessage(undefined);
    try {
      const outcome = await session.login({ email: email.trim(), password });
      // 성공하면 주소 연결이 역할에 맞는 홈으로 보낸다.
      if (outcome === 'unsupportedRole') setMessage('승객과 기사 계정으로만 이용할 수 있어요.');
    } catch (error) {
      setMessage(loginErrorMessage(error));
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className={styles.fields}>
        <TextField
          ref={emailRef}
          label="이메일"
          type="email"
          name="email"
          autoComplete="username"
          autoCapitalize="none"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fieldErrors.email}
        />
        <TextField
          ref={passwordRef}
          label="비밀번호"
          type="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={fieldErrors.password}
        />
        <Notice>{message}</Notice>
      </div>
      <Button type="submit" pending={pending}>
        {pending ? '로그인하고 있어요' : '로그인'}
      </Button>
    </form>
  );
}
