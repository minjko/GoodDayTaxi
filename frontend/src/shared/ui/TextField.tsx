import { useId, type ComponentProps } from 'react';
import styles from './TextField.module.css';

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'className' | 'id'> {
  label: string;
  /** 칸 뒤에 붙는 단위. 화면을 읽어 주는 기능은 이름표에서 단위를 읽으므로 이름표에도 넣는다. */
  unit?: string;
  /** 무엇을 적어야 하는지 미리 알려 주는 말 */
  hint?: string;
  error?: string | undefined;
}

export function TextField({ label, unit, hint, error, ...rest }: TextFieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.line}>
        <input
          {...rest}
          id={id}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? noteId : undefined}
        />
        {unit && <span aria-hidden="true">{unit}</span>}
      </div>
      {(error || hint) && (
        <p id={noteId} className={error ? styles.error : styles.hint}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
