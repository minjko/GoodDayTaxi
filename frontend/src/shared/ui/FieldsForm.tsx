import { useRef, useState, type ComponentProps, type SubmitEvent } from 'react';
import { Actions } from './Actions';
import { Button } from './Button';
import styles from './FieldsForm.module.css';
import { Notice } from './Notice';
import { TextField } from './TextField';

export type Values<Name extends string> = Record<Name, string>;
export type Errors<Name extends string> = Partial<Record<Name, string>>;

export interface Field<Name extends string> extends Pick<
  ComponentProps<typeof TextField>,
  'label' | 'hint' | 'type' | 'inputMode' | 'autoComplete' | 'placeholder'
> {
  name: Name;
}

interface FieldsFormProps<Name extends string> {
  /** 위에서 아래로 보여 줄 순서 */
  fields: readonly Field<Name>[];
  initial?: Partial<Values<Name>>;
  /** 틀린 칸의 이름과 고칠 방법. 틀린 곳이 없으면 빈 객체를 준다. */
  validate: (values: Values<Name>) => Errors<Name>;
  submitLabel: string;
  pending: boolean;
  /** 서버가 알려 준 오류 */
  error: string | undefined;
  onSubmit: (values: Values<Name>) => void;
}

/** 글자를 적는 칸이 여러 개인 양식. 틀린 첫 칸으로 옮겨 주는 일까지 맡는다. */
export function FieldsForm<Name extends string>({
  fields,
  initial = {},
  validate,
  submitLabel,
  pending,
  error,
  onSubmit,
}: FieldsFormProps<Name>) {
  const [typed, setTyped] = useState<Partial<Values<Name>>>(initial);
  const [errors, setErrors] = useState<Errors<Name>>({});
  const inputs = useRef(new Map<Name, HTMLInputElement>());

  function submit() {
    const values = Object.fromEntries(
      fields.map(({ name }) => [name, (typed[name] ?? '').trim()]),
    ) as Values<Name>;
    const found = validate(values);
    setErrors(found);
    const wrong = fields.find(({ name }) => found[name]);
    if (wrong) inputs.current.get(wrong.name)?.focus();
    else onSubmit(values);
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
      {fields.map(({ name, ...field }) => (
        <TextField
          key={name}
          {...field}
          ref={(input) => {
            if (input) inputs.current.set(name, input);
            return () => {
              inputs.current.delete(name);
            };
          }}
          name={name}
          value={typed[name] ?? ''}
          onChange={(event) => {
            const { value } = event.target;
            setTyped((before) => ({ ...before, [name]: value }));
          }}
          error={errors[name]}
        />
      ))}
      <Actions>
        <Notice>{error}</Notice>
        <Button type="submit" pending={pending}>
          {pending ? '잠시만 기다려 주세요' : submitLabel}
        </Button>
      </Actions>
    </form>
  );
}
