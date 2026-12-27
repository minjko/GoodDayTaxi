import { LoginForm, useSessionState } from '@/features/auth';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { TaxiArt } from '@/shared/ui/TaxiArt';
import { PATH } from '../paths';
import styles from './LoginPage.module.css';

export function LoginPage() {
  const state = useSessionState();
  const expired = state.status === 'guest' && state.expired;

  return (
    <div className={styles.page}>
      <header className={styles.brand}>
        <span className={styles.name}>굿데이택시</span>
        <TaxiArt className={styles.taxi} />
      </header>
      <main className={styles.content}>
        <h1>이메일로 로그인해 주세요</h1>
        <LoginForm notice={expired ? '로그인한 지 오래되어 다시 로그인이 필요해요.' : undefined} />
        <ButtonLink variant="quiet" to={PATH.signup}>
          회원가입
        </ButtonLink>
      </main>
    </div>
  );
}
