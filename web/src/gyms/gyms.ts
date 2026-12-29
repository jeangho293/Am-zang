import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/http';

export const PARKING_LABELS = {
  free: '무료 주차',
  paid: '유료 주차',
  none: '주차 불가',
  unknown: '주차 확인 필요',
};
export type ParkingType = keyof typeof PARKING_LABELS;

export const PRICE_LABELS = {
  day: '일일권',
  count: '횟수권',
  period: '기간권',
  rental: '대여',
  other: '기타',
};
export type PriceKind = keyof typeof PRICE_LABELS;

export const CHECK_LABELS = {
  phone: '전화번호',
  hours: '영업시간',
  prices: '비용',
  parking: '주차',
  grades: '난이도',
};
export type CheckItem = keyof typeof CHECK_LABELS;

export const STATUS_LABELS = { open: '영업 중', suspended: '임시 휴업', closed: '폐업' };
export type GymStatus = keyof typeof STATUS_LABELS;

export interface Hours {
  weekday: number;
  closed: boolean;
  opensAt: string | null;
  closesAt: string | null;
}

export interface Price {
  kind: PriceKind;
  name: string;
  amount: number;
  memo: string | null;
}

export interface Grade {
  id: number;
  name: string;
  color: string;
  vMin: string | null;
  vMax: string | null;
  active: boolean;
}

interface GymBase {
  id: number;
  name: string;
  region: string;
  address: string;
  phone: string | null;
  mapUrl: string | null;
  websiteUrl: string | null;
  parkingType: ParkingType;
  parkingMemo: string | null;
  closureNote: string | null;
  status: GymStatus;
  verifiedOn: string;
  /** 확실하지 않아 "확인 필요"로 보여 줄 항목 */
  needsCheck: CheckItem[];
}

export type GymListItem = GymBase & { hours: Hours[] };
export type Gym = GymListItem & { prices: Price[]; grades: Grade[] };

export type GymInput = Omit<GymBase, 'id'> & {
  hours: Hours[];
  prices: Price[];
  /** 새 난이도에는 id가 없습니다. */
  grades: (Omit<Grade, 'id' | 'active'> & { id?: number })[];
};

const GYMS = ['gyms'];

export const useGyms = () =>
  useQuery({ queryKey: GYMS, queryFn: () => api<GymListItem[]>('/gyms') });

export const useGym = (id: number | null) =>
  useQuery({
    queryKey: [...GYMS, id],
    queryFn: () => api<Gym>(`/gyms/${id}`),
    enabled: id !== null,
  });

export const useAdminGyms = () =>
  useQuery({ queryKey: [...GYMS, 'admin'], queryFn: () => api<GymBase[]>('/admin/gyms') });

/** id가 있으면 그 암장을 고치고, 없으면 새로 등록합니다. */
export function useSaveGym(id?: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (gym: GymInput) =>
      id === undefined
        ? api<Gym>('/admin/gyms', 'POST', gym)
        : api<Gym>(`/admin/gyms/${id}`, 'PUT', gym),
    onSuccess: () => client.invalidateQueries({ queryKey: GYMS }),
  });
}
