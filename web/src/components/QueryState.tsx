import { Alert, Box, Button, CircularProgress } from '@mui/material';
import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ApiError } from '../api/http';

interface Props<T> {
  query: UseQueryResult<T>;
  notFound?: string;
  children: (data: T) => ReactNode;
}

/** 불러오는 중과 실패를 같은 모양으로 보여 주고, 받은 뒤에 내용을 그립니다. */
export function QueryState<T>({ query, notFound, children }: Props<T>) {
  if (query.data !== undefined) return children(query.data);
  if (query.isPending) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}>
        <CircularProgress aria-label="불러오는 중" />
      </Box>
    );
  }
  if (notFound && query.error instanceof ApiError && query.error.status === 404) {
    return <Alert severity="info">{notFound}</Alert>;
  }
  return (
    <Alert severity="error" action={<Button onClick={() => query.refetch()}>다시 시도</Button>}>
      불러오지 못했습니다.
    </Alert>
  );
}
