import { useRef, useState, type SubmitEvent } from 'react';
import { Actions } from '@/shared/ui/Actions';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Notice } from '@/shared/ui/Notice';
import { TextField } from '@/shared/ui/TextField';
import { parseEndTrip, type EndTripErrors } from '../model/endTripForm';
import type { TripReport } from '../model/trip';
import styles from './EndTripForm.module.css';

interface EndTripFormProps {
  pending: boolean;
  error: string | undefined;
  onSubmit: (report: TripReport) => void;
  onBack: () => void;
}

export function EndTripForm({ pending, error, onSubmit, onBack }: EndTripFormProps) {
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
      className={styles.form}
      noValidate
      onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className={styles.fields}>
        <Card>
          <TextField
            ref={distanceRef}
            label="이동 거리(km)"
            unit="km"
            name="distance"
            inputMode="decimal"
            autoComplete="off"
            value={distance}
            onChange={(event) => setDistance(event.target.value)}
            error={errors.distance}
          />
        </Card>
        <Card>
          <TextField
            ref={durationRef}
            label="운행 시간(분)"
            unit="분"
            name="duration"
            inputMode="numeric"
            autoComplete="off"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            error={errors.duration}
          />
        </Card>
      </div>
      <Actions>
        <Notice>{error}</Notice>
        <Button type="submit" large pending={pending}>
          {pending ? '종료하고 있어요' : '운행 종료하기'}
        </Button>
        <Button variant="quiet" pending={pending} onClick={onBack}>
          아직 운행 중이에요
        </Button>
      </Actions>
    </form>
  );
}
