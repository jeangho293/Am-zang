import { describe, expect, it } from 'vitest';
import { formatDate, formatHours, formatVRange, today } from './format';

const day = { weekday: 1, closed: false, opensAt: '10:00', closesAt: '23:00' };

describe('format', () => {
  it('오늘은 한국 날짜다', () => {
    expect(today(new Date('2026-12-28T15:00:00Z'))).toBe('2026-12-29');
  });

  it('날짜에 요일을 붙인다', () => {
    expect(formatDate('2026-12-29')).toBe('2026년 12월 29일 (화)');
  });

  it('영업시간을 상태에 맞게 보여 준다', () => {
    expect(formatHours(day)).toBe('10:00~23:00');
    expect(formatHours({ ...day, closesAt: '00:00' })).toBe('10:00~24:00');
    expect(formatHours({ ...day, closed: true })).toBe('휴무');
    expect(formatHours(undefined)).toBe('확인 필요');
  });

  it('V등급은 있는 만큼만 보여 준다', () => {
    expect(formatVRange({ vMin: 'V1', vMax: 'V2' })).toBe('V1~V2');
    expect(formatVRange({ vMin: 'V3', vMax: 'V3' })).toBe('V3');
    expect(formatVRange({ vMin: null, vMax: null })).toBeNull();
  });
});
