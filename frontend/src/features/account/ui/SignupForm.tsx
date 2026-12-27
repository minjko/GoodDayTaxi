import { useState } from 'react';
import { FieldsForm } from '@/shared/ui/FieldsForm';
import { RadioGroup } from '@/shared/ui/RadioGroup';
import type { Signup } from '../model/account';
import { fieldsOf, validateFields } from '../model/fields';

const KINDS = [
  { value: 'passenger', label: '승객' },
  { value: 'driver', label: '기사' },
] as const;
type Kind = (typeof KINDS)[number]['value'];

const PASSENGER_FIELDS = fieldsOf('email', 'password', 'name', 'phone', 'slackId');
const DRIVER_FIELDS = [...PASSENGER_FIELDS, ...fieldsOf('plate', 'model', 'color')];

interface SignupFormProps {
  pending: boolean;
  error: string | undefined;
  onSubmit: (form: Signup) => void;
}

export function SignupForm({ pending, error, onSubmit }: SignupFormProps) {
  const [kind, setKind] = useState<Kind>('passenger');
  return (
    <>
      <RadioGroup label="어떻게 이용하세요?" options={KINDS} value={kind} onChange={setKind} />
      <FieldsForm
        fields={kind === 'driver' ? DRIVER_FIELDS : PASSENGER_FIELDS}
        validate={validateFields}
        submitLabel="가입하기"
        pending={pending}
        error={error}
        onSubmit={({ email, password, name, phone, slackId, plate, model, color }) =>
          onSubmit({
            email,
            password,
            name,
            phone,
            slackId,
            vehicle: kind === 'driver' ? { plate: plate.replace(/\s/g, ''), model, color } : null,
          })
        }
      />
    </>
  );
}
