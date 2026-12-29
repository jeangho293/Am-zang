import { Alert, Button, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { useMe, useSignOut } from '../auth/useAuth';

export function MeScreen() {
  const { data: me } = useMe();
  const signOut = useSignOut();
  if (!me) return null;

  return (
    <Stack spacing={2}>
      <Typography component="h1" variant="h5">
        {me.nickname}
      </Typography>
      <Typography color="text.secondary">{me.email}</Typography>
      {me.role === 'admin' && (
        <Button component={Link} to="/admin/gyms" variant="outlined">
          암장 관리
        </Button>
      )}
      <Button onClick={() => signOut.mutate()} loading={signOut.isPending} color="inherit">
        로그아웃
      </Button>
      {signOut.isError && <Alert severity="error">로그아웃하지 못했습니다.</Alert>}
    </Stack>
  );
}
