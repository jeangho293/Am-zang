import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/http';

export interface Climb {
  id: number;
  gradeName: string;
  gradeColor: string;
  completed: boolean;
  attempts: number | null;
  memo: string | null;
}

export interface Visit {
  id: number;
  visitedOn: string;
  memo: string | null;
  gym: { id: number; name: string };
  climbs: Climb[];
}

export interface NewVisit {
  gymId: number;
  visitedOn: string;
  memo: string | null;
  climbs: { gradeId: number; completed: boolean; attempts: number | null; memo: string | null }[];
}

const VISITS = ['visits'];

export const useVisits = () =>
  useQuery({ queryKey: VISITS, queryFn: () => api<Visit[]>('/visits') });

export const useVisit = (id: number) =>
  useQuery({ queryKey: [...VISITS, id], queryFn: () => api<Visit>(`/visits/${id}`) });

export function useCreateVisit() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (visit: NewVisit) => api<Visit>('/visits', 'POST', visit),
    onSuccess: (visit) => {
      client.setQueryData([...VISITS, visit.id], visit);
      return client.invalidateQueries({ queryKey: VISITS, exact: true });
    },
  });
}

/** 한 번 만에 완등한 문제는 플래시입니다. */
export const climbResult = ({ completed, attempts }: Pick<Climb, 'completed' | 'attempts'>) =>
  completed ? (attempts === 1 ? '플래시' : '완등') : '미완등';

export const visitSummary = ({ climbs }: Visit) =>
  `${climbs.length}문제 중 ${climbs.filter(({ completed }) => completed).length}개 완등`;
