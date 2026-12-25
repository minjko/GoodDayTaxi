import { useRef, useState, type SubmitEvent } from 'react';
import { Button } from '@/shared/ui/Button';
import { Notice } from '@/shared/ui/Notice';
import { Stack } from '@/shared/ui/Stack';
import { TextField } from '@/shared/ui/TextField';
import { validateCall, type CallFieldErrors } from '../model/callForm';
import type { CallRequest } from '../model/dispatch';

interface CallFormProps {
  pending: boolean;
  error: string | undefined;
  onSubmit: (call: CallRequest) => void;
}

/** 입력과 확인만 맡는다. 보내는 일은 이용 흐름이 한다. */
export function CallForm({ pending, error, onSubmit }: CallFormProps) {
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [errors, setErrors] = useState<CallFieldErrors>({});
  const pickupRef = useRef<HTMLInputElement>(null);
  const destinationRef = useRef<HTMLInputElement>(null);

  function submit() {
    const found = validateCall({ pickup, destination });
    setErrors(found);
    if (found.pickup) return pickupRef.current?.focus();
    if (found.destination) return destinationRef.current?.focus();
    onSubmit({ pickup, destination });
  }

  return (
    <form
      noValidate
      onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        submit();
      }}
    >
      <Stack>
        <TextField
          ref={pickupRef}
          label="출발지"
          name="pickup"
          autoComplete="off"
          value={pickup}
          onChange={(event) => setPickup(event.target.value)}
          error={errors.pickup}
        />
        <TextField
          ref={destinationRef}
          label="도착지"
          name="destination"
          autoComplete="off"
          value={destination}
          onChange={(event) => setDestination(event.target.value)}
          error={errors.destination}
        />
        <Notice>{error}</Notice>
        <Button type="submit" pending={pending}>
          {pending ? '호출하고 있어요' : '호출하기'}
        </Button>
      </Stack>
    </form>
  );
}
