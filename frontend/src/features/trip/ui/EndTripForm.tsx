import { useRef, useState, type SubmitEvent } from 'react';
import { Button } from '@/shared/ui/Button';
import { Notice } from '@/shared/ui/Notice';
import { Stack } from '@/shared/ui/Stack';
import { TextField } from '@/shared/ui/TextField';
import { parseEndTrip, type EndTripErrors } from '../model/endTripForm';
import type { TripReport } from '../model/trip';

interface EndTripFormProps {
  pending: boolean;
  error: string | undefined;
  onSubmit: (report: TripReport) => void;
}

export function EndTripForm({ pending, error, onSubmit }: EndTripFormProps) {
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');
  const [errors, setErrors] = useState<EndTripErrors>({});
  const distanceRef = useRef<HTMLInputElement>(null);
  const durationRef = useRef<HTMLInputElement>(null);

  function submit() {
    const parsed = parseEndTrip({ distance, duration });
    if (parsed.ok) {
      setErrors({});
      onSubmit(parsed.report);
      return;
    }
    setErrors(parsed.errors);
    if (parsed.errors.distance) distanceRef.current?.focus();
    else if (parsed.errors.duration) durationRef.current?.focus();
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
          ref={distanceRef}
          label="운행 거리(km)"
          name="distance"
          inputMode="decimal"
          autoComplete="off"
          value={distance}
          onChange={(event) => setDistance(event.target.value)}
          error={errors.distance}
        />
        <TextField
          ref={durationRef}
          label="운행 시간(분)"
          name="duration"
          inputMode="numeric"
          autoComplete="off"
          value={duration}
          onChange={(event) => setDuration(event.target.value)}
          error={errors.duration}
        />
        <Notice>{error}</Notice>
        <Button type="submit" pending={pending}>
          {pending ? '종료하고 있어요' : '운행 종료'}
        </Button>
      </Stack>
    </form>
  );
}
