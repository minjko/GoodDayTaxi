import { expect, it } from 'vitest';
import { formatPlate } from './account';

it.each([
  ['12가3456', '12가 3456'],
  ['123가 4567', '123가 4567'],
  ['임시번호', '임시번호'],
])('%s를 번호판처럼 띄운다', (plate, expected) => {
  expect(formatPlate(plate)).toBe(expected);
});
