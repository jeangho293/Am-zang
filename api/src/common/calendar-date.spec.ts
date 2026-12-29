import { describe, expect, it } from 'vitest';
import { isPastOrToday, todayInSeoul } from './calendar-date';

describe('todayInSeoul', () => {
  it('UTC로는 전날이어도 한국 날짜를 쓴다', () => {
    expect(todayInSeoul(new Date('2026-12-28T15:00:00Z'))).toBe('2026-12-29');
    expect(todayInSeoul(new Date('2026-12-28T14:59:59Z'))).toBe('2026-12-28');
  });
});

describe('isPastOrToday', () => {
  it.each([
    ['2026-12-29', true],
    ['2024-02-29', true],
    ['2026-12-30', false],
    ['2026-02-30', false],
    ['2026-13-01', false],
    ['2026-1-1', false],
    [20261229, false],
  ])('%s → %s', (value, expected) => {
    expect(isPastOrToday(value, '2026-12-29')).toBe(expected);
  });
});
