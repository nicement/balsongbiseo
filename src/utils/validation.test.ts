import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ParcelItem } from '../types';
import { evaluateItemValidation, formatKoreanPhoneNumber, validateAndDetectDuplicates } from './validation';

const parcel = (overrides: Partial<ParcelItem>): ParcelItem => ({
  id: '1',
  sourceFileName: '예시.png',
  senderName: '예시 과일가게',
  senderPhone: '019-0000-0000',
  recipientName: '홍길동',
  recipientPhone: '019-0000-0001',
  recipientAddress: '서울시 예시구 견본로 1',
  notes: '',
  processedAt: '',
  validation: { isValid: true, errors: [], warnings: [] },
  ...overrides,
});

test('전화번호를 종류별 자릿수에 맞춰 하이픈으로 나눈다', () => {
  assert.equal(formatKoreanPhoneNumber('019 0000 0001'), '019-0000-0001');
  assert.equal(formatKoreanPhoneNumber('020000000'), '02-000-0000');
  assert.equal(formatKoreanPhoneNumber('0200000000'), '02-0000-0000');
  assert.equal(formatKoreanPhoneNumber('0310000000'), '031-000-0000');
  assert.equal(formatKoreanPhoneNumber('15880000'), '1588-0000');
});

test('알 수 없는 자릿수의 전화번호는 원문을 남긴다', () => {
  assert.equal(formatKoreanPhoneNumber(' 0190-000 '), '0190-000');
});

test('받는 사람 정보가 틀리면 오류, 보내는 사람 정보가 없으면 경고로 처리한다', () => {
  assert.equal(evaluateItemValidation(parcel({ recipientPhone: '019-0000' })).isValid, false);

  const missingSender = evaluateItemValidation(parcel({ senderName: '', senderPhone: '' }));
  assert.equal(missingSender.isValid, true);
  assert.equal(missingSender.warnings.length, 2);
});

test('표기가 달라도 같은 연락처나 주소면 중복으로 표시한다', () => {
  const items = validateAndDetectDuplicates([
    parcel({ id: '1' }),
    parcel({ id: '2', recipientPhone: '01900000001', recipientAddress: '부산시 예시구 견본로 2' }),
    parcel({ id: '3', recipientPhone: '019-0000-0003', recipientAddress: '서울시  예시구 견본로1' }),
    parcel({ id: '4', recipientPhone: '019-0000-0004', recipientAddress: '대전시 예시구 견본로 4' }),
  ]);
  assert.deepEqual(items.map((item) => item.validation.isDuplicate ?? false), [true, true, true, false]);
});
