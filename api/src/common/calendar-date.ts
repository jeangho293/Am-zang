import { registerDecorator } from 'class-validator';

const seoulDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' });

/** 한국 시간 기준 오늘. 서버가 어느 시간대에서 돌아도 같습니다. */
export const todayInSeoul = (now = new Date()): string => seoulDate.format(now);

export function isPastOrToday(value: unknown, today = todayInSeoul()): boolean {
  if (typeof value !== 'string' || !/^[12]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  // 2월 30일처럼 없는 날짜는 다른 날로 바뀌므로 다시 비교합니다.
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return false;
  return value <= today;
}

/** 실제로 있는 날짜(YYYY-MM-DD)이며 미래가 아니어야 합니다. */
export const IsPastOrToday = () => (target: object, propertyName: string) =>
  registerDecorator({
    name: 'isPastOrToday',
    target: target.constructor,
    propertyName,
    validator: {
      validate: (value: unknown) => isPastOrToday(value),
      defaultMessage: () => `${propertyName}은(는) 오늘까지의 날짜(YYYY-MM-DD)여야 합니다.`,
    },
  });
