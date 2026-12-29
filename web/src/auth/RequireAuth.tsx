import { Alert, Box, Button, CircularProgress } from '@mui/material';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useMe } from './useAuth';

/** 화면을 가리는 용도입니다. 실제 권한은 서버가 모든 요청에서 검사합니다. */
export function RequireAuth({ admin = false }: { admin?: boolean }) {
  const me = useMe();
  const location = useLocation();

  if (me.isPending) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}>
        <CircularProgress aria-label="불러오는 중" />
      </Box>
    );
  }
  if (me.isError) {
    return (
      <Alert severity="error" action={<Button onClick={() => me.refetch()}>다시 시도</Button>}>
        로그인 상태를 확인하지 못했습니다.
      </Alert>
    );
  }
  if (!me.data) {
    const from = location.pathname + location.search;
    return <Navigate to="/login" replace state={{ from }} />;
  }
  if (admin && me.data.role !== 'admin') {
    return <Alert severity="warning">관리자만 볼 수 있는 화면입니다.</Alert>;
  }
  return <Outlet />;
}
