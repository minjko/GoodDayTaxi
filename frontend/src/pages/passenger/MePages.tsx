import { useNavigate } from 'react-router';
import { ProfileForm, useProfile } from '@/features/account';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { InfoList } from '@/shared/ui/InfoList';
import { Loadable } from '@/shared/ui/Loadable';
import { Screen } from '@/shared/ui/Screen';
import { LogoutButton } from '../LogoutButton';
import { PATH } from '../paths';
import { PassengerTabs } from './PassengerTabs';

export function PassengerMePage() {
  return (
    <Screen title="내 정보" tabs={<PassengerTabs />}>
      <Loadable query={useProfile()}>
        {({ name, email, phone }) => (
          <>
            <InfoList items={{ 이름: name, 이메일: email, '휴대폰 번호': phone }} />
            <ButtonLink to={PATH.passengerEdit}>이름과 번호 바꾸기</ButtonLink>
          </>
        )}
      </Loadable>
      <LogoutButton />
      <ButtonLink variant="quiet" to={PATH.passengerLeave}>
        회원 탈퇴
      </ButtonLink>
    </Screen>
  );
}

export function PassengerEditPage() {
  const navigate = useNavigate();
  return (
    <Screen title="바꿀 내용을 적어 주세요" backTo={PATH.passengerMe}>
      <Loadable query={useProfile()}>
        {(profile) => (
          <ProfileForm
            profile={profile}
            onSaved={() => void navigate(PATH.passengerMe, { replace: true })}
          />
        )}
      </Loadable>
    </Screen>
  );
}
