import type { Errors, Field, Values } from '@/shared/ui/FieldsForm';

/**
 * 가입과 정보 수정이 함께 쓰는 입력 칸과 규칙. 서버의 규칙과 같다.
 * 여기서 막는 것은 빨리 알려 주기 위해서고, 최종 확인은 서버가 한다.
 */
interface Rule extends Omit<Field<string>, 'name'> {
  test: RegExp;
  message: string;
}

const RULES = {
  email: {
    label: '이메일',
    type: 'email',
    autoComplete: 'username',
    test: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: '이메일 주소를 다시 확인해 주세요.',
  },
  password: {
    label: '비밀번호',
    type: 'password',
    autoComplete: 'new-password',
    hint: '8자 이상이고 영문 대문자와 소문자, 숫자, 특수문자(@$!%*?&)를 모두 넣어 주세요.',
    test: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,50}$/,
    message: '8자 이상이고 영문 대문자와 소문자, 숫자, 특수문자(@$!%*?&)가 모두 있어야 해요.',
  },
  name: {
    label: '이름',
    autoComplete: 'name',
    test: /^.{2,50}$/,
    message: '이름을 두 글자 이상 적어 주세요.',
  },
  phone: {
    label: '휴대폰 번호',
    type: 'tel',
    autoComplete: 'tel',
    placeholder: '010-1234-5678',
    test: /^01\d-?\d{3,4}-?\d{4}$/,
    message: '휴대폰 번호를 다시 확인해 주세요.',
  },
  slackId: {
    label: '슬랙 ID',
    autoComplete: 'off',
    hint: '알림을 받을 슬랙의 멤버 ID예요. 예: U01234ABCDE',
    test: /\S/,
    message: '슬랙 ID를 적어 주세요.',
  },
  plate: {
    label: '차량 번호',
    autoComplete: 'off',
    placeholder: '12가3456',
    test: /^\d{2,3}[가-힣]\s?\d{4}$/,
    message: '차량 번호를 12가3456처럼 적어 주세요.',
  },
  model: {
    label: '차종',
    autoComplete: 'off',
    placeholder: '쏘나타',
    test: /^.{2,30}$/,
    message: '차종을 두 글자 이상 적어 주세요.',
  },
  color: {
    label: '차량 색상',
    autoComplete: 'off',
    placeholder: '흰색',
    test: /^.{2,20}$/,
    message: '색상을 두 글자 이상 적어 주세요.',
  },
} satisfies Record<string, Rule>;

export type FieldName = keyof typeof RULES;

export function fieldsOf<Name extends FieldName>(...names: Name[]): Field<Name>[] {
  return names.map((name) => {
    const { label, type, autoComplete, hint, placeholder }: Rule = RULES[name];
    return {
      name,
      label,
      autoComplete,
      ...(type && { type }),
      ...(hint && { hint }),
      ...(placeholder && { placeholder }),
    };
  });
}

export function validateFields<Name extends FieldName>(values: Values<Name>): Errors<Name> {
  const errors: Errors<Name> = {};
  for (const name of Object.keys(values) as Name[])
    if (!RULES[name].test.test(values[name])) errors[name] = RULES[name].message;
  return errors;
}
