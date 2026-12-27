import { useRef, useState, type SubmitEvent } from 'react';
import { formatDay } from '@/shared/format/date';
import { Actions } from '@/shared/ui/Actions';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Notice } from '@/shared/ui/Notice';
import { TextField } from '@/shared/ui/TextField';
import { validateCall, type CallFieldErrors } from '../model/callForm';
import type { CallRequest, RecentPlace } from '../model/dispatch';
import styles from './CallForm.module.css';

interface CallFormProps {
  recentPlaces: readonly RecentPlace[];
  /** 홈에서 최근 장소를 눌러 왔을 때 미리 채워 둘 도착지 */
  initialDestination: string;
  pending: boolean;
  error: string | undefined;
  onSubmit: (call: CallRequest) => void;
}

/** 입력과 확인만 맡는다. 보내는 일은 이용 흐름이 한다. */
export function CallForm({
  recentPlaces,
  initialDestination,
  pending,
  error,
  onSubmit,
}: CallFormProps) {
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState(initialDestination);
  const [errors, setErrors] = useState<CallFieldErrors>({});
  const pickupRef = useRef<HTMLInputElement>(null);
  const destinationRef = useRef<HTMLInputElement>(null);

  function submit() {
    const found = validateCall({ pickup, destination });
    setErrors(found);
    if (found.destination) return destinationRef.current?.focus();
    if (found.pickup) return pickupRef.current?.focus();
    onSubmit({ pickup, destination });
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
      <TextField
        ref={destinationRef}
        label="도착지"
        name="destination"
        autoComplete="off"
        value={destination}
        onChange={(event) => setDestination(event.target.value)}
        error={errors.destination}
      />
      <TextField
        ref={pickupRef}
        label="출발지"
        name="pickup"
        autoComplete="off"
        value={pickup}
        onChange={(event) => setPickup(event.target.value)}
        error={errors.pickup}
      />
      {recentPlaces.length > 0 && (
        <section>
          <h2 className={styles.recentTitle}>최근에 간 곳</h2>
          {recentPlaces.map(({ address, date }) => (
            <button
              key={address}
              type="button"
              className={styles.place}
              onClick={() => {
                setDestination(address);
                pickupRef.current?.focus();
              }}
            >
              <span className={styles.icon}>
                <Icon name="clock" size={20} />
              </span>
              <span>
                <span className={styles.address}>{address}</span>
                <span className={styles.date}>{formatDay(date)}</span>
              </span>
            </button>
          ))}
        </section>
      )}
      <Actions>
        <Notice>{error}</Notice>
        <Button type="submit" pending={pending}>
          {pending ? '부르고 있어요' : '택시 부르기'}
        </Button>
      </Actions>
    </form>
  );
}
