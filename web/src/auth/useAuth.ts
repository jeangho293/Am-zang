import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '../api/http';

export interface Me {
  id: number;
  email: string;
  nickname: string;
  role: 'user' | 'admin';
}

const ME = ['me'];

async function fetchMe(): Promise<Me | null> {
  try {
    return await api<Me>('/auth/me');
  } catch (error) {
    // 로그인하지 않은 것은 오류가 아니라 정상 상태입니다.
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export const useMe = () => useQuery({ queryKey: ME, queryFn: fetchMe });

export function useSignIn() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (credential: string) => api<Me>('/auth/google', 'POST', { credential }),
    onSuccess: (me) => client.setQueryData(ME, me),
  });
}

export function useSignOut() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => api<void>('/auth/logout', 'POST'),
    onSuccess: () => {
      // 다음 사람이 이전 사람의 기록을 보지 않도록 받아 둔 데이터를 모두 비웁니다.
      // 화면이 보고 있는 로그인 상태는 지우지 않고 값을 바꿔야 바로 반영됩니다.
      client.setQueryData(ME, null);
      client.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== ME[0] });
    },
  });
}
