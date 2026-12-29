import type { Grade, Hours } from './gyms';

export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
/** 화면에는 월요일부터 보여 줍니다. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

const seoulDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' });

/** 한국 시간 기준 오늘(YYYY-MM-DD) */
export const today = (now = new Date()): string => seoulDate.format(now);

export const weekdayOf = (date: string): number => new Date(`${date}T00:00:00Z`).getUTCDay();

export const formatDate = (date: string): string => {
  const [year, month, day] = date.split('-').map(Number);
  return `${year}년 ${month}월 ${day}일 (${WEEKDAYS[weekdayOf(date)]})`;
};

export function formatHours(hours: Hours | undefined): string {
  if (!hours) return '확인 필요';
  if (hours.closed) return '휴무';
  // 자정에 닫는 곳은 00:00보다 24:00이 알아보기 쉽습니다.
  return `${hours.opensAt}~${hours.closesAt === '00:00' ? '24:00' : hours.closesAt}`;
}

export const hoursOn = (hours: Hours[], weekday: number) =>
  hours.find((day) => day.weekday === weekday);

export const formatWon = (amount: number): string => `${amount.toLocaleString('ko-KR')}원`;

export function formatVRange({ vMin, vMax }: Pick<Grade, 'vMin' | 'vMax'>): string | null {
  if (vMin && vMax && vMin !== vMax) return `${vMin}~${vMax}`;
  return vMin ?? vMax;
}
