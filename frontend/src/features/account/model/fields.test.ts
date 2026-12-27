import { describe, expect, it } from 'vitest';
import { validateFields, type FieldName } from './fields';

describe('계정 입력 규칙', () => {
  it.each<[FieldName, string, boolean]>([
    ['email', 'a@b.co', true],
    ['email', 'a@b', false],
    ['password', 'Abcdef1!', true],
    ['password', 'abcdef1!', false],
    ['password', 'Abcdef1#', false], // 서버가 받지 않는 특수문자
    ['password', 'Abc1!', false],
    ['name', '김', false],
    ['phone', '01012345678', true],
    ['phone', '02-123-4567', false],
    ['plate', '123가4567', true],
    ['plate', '가1234', false],
    ['slackId', '', false],
  ])('%s에 %s를 적으면 %s', (name, value, isRight) => {
    expect(validateFields({ [name]: value } as Record<FieldName, string>)[name] === undefined).toBe(
      isRight,
    );
  });
});
