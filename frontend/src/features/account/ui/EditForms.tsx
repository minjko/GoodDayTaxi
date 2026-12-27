import { errorMessage } from '@/shared/api/errorMessage';
import { FieldsForm } from '@/shared/ui/FieldsForm';
import type { Profile, Vehicle } from '../model/account';
import { fieldsOf, validateFields } from '../model/fields';
import { useUpdateProfile, useUpdateVehicle } from '../model/useAccount';

const PROFILE_FIELDS = fieldsOf('name', 'phone');
const VEHICLE_FIELDS = fieldsOf('plate', 'model', 'color');

export function ProfileForm({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const update = useUpdateProfile();
  return (
    <FieldsForm
      fields={PROFILE_FIELDS}
      initial={{ name: profile.name, phone: profile.phone }}
      validate={validateFields}
      submitLabel="저장하기"
      pending={update.isPending}
      error={errorMessage(update.error)}
      onSubmit={(values) => update.mutate(values, { onSuccess: onSaved })}
    />
  );
}

export function VehicleForm({ vehicle, onSaved }: { vehicle: Vehicle; onSaved: () => void }) {
  const update = useUpdateVehicle();
  return (
    <FieldsForm
      fields={VEHICLE_FIELDS}
      initial={{ ...vehicle }}
      validate={validateFields}
      submitLabel="저장하기"
      pending={update.isPending}
      error={errorMessage(update.error)}
      onSubmit={({ plate, ...rest }) =>
        update.mutate({ ...rest, plate: plate.replace(/\s/g, '') }, { onSuccess: onSaved })
      }
    />
  );
}
