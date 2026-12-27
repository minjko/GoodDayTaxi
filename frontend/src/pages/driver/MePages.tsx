import { useNavigate } from 'react-router';
import { formatPlate, ProfileForm, useProfile, VehicleForm } from '@/features/account';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { InfoList } from '@/shared/ui/InfoList';
import { Loadable } from '@/shared/ui/Loadable';
import { Screen } from '@/shared/ui/Screen';
import { LogoutButton } from '../LogoutButton';
import { PATH } from '../paths';
import { DriverTabs } from './DriverTabs';
import { useMe } from './useMe';

export function DriverMePage() {
  return (
    <Screen title="내 정보" backTo={PATH.driverHome} tabs={<DriverTabs />}>
      <Loadable query={useProfile()}>
        {({ name, email, phone }) => (
          <>
            <InfoList items={{ 이름: name, 이메일: email, '휴대폰 번호': phone }} />
            <ButtonLink variant="quiet" to={PATH.driverEdit}>
              이름과 번호 바꾸기
            </ButtonLink>
          </>
        )}
      </Loadable>
      <Loadable query={useMe()}>
        {({ vehicle }) => (
          <>
            <InfoList
              items={{
                '차량 번호': formatPlate(vehicle.plate),
                차종: vehicle.model,
                '차량 색상': vehicle.color,
              }}
            />
            <ButtonLink variant="quiet" to={PATH.driverVehicle}>
              차량 정보 바꾸기
            </ButtonLink>
          </>
        )}
      </Loadable>
      <LogoutButton />
      <ButtonLink variant="quiet" to={PATH.driverLeave}>
        회원 탈퇴
      </ButtonLink>
    </Screen>
  );
}

export function DriverEditPage() {
  const navigate = useNavigate();
  return (
    <Screen title="바꿀 내용을 적어 주세요" backTo={PATH.driverMe}>
      <Loadable query={useProfile()}>
        {(profile) => (
          <ProfileForm
            profile={profile}
            onSaved={() => void navigate(PATH.driverMe, { replace: true })}
          />
        )}
      </Loadable>
    </Screen>
  );
}

export function VehiclePage() {
  const navigate = useNavigate();
  return (
    <Screen title="차량 정보를 적어 주세요" backTo={PATH.driverMe}>
      <Loadable query={useMe()}>
        {({ vehicle }) => (
          <VehicleForm
            vehicle={vehicle}
            onSaved={() => void navigate(PATH.driverMe, { replace: true })}
          />
        )}
      </Loadable>
    </Screen>
  );
}
