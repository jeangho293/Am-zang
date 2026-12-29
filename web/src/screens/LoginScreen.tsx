import { Alert, Stack, Typography } from '@mui/material';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useMe, useSignIn } from '../auth/useAuth';

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

export function LoginScreen() {
  const me = useMe();
  const signIn = useSignIn();
  const [googleFailed, setGoogleFailed] = useState(false);
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/gyms';

  if (me.data) return <Navigate to={from} replace />;

  return (
    <Stack spacing={2} sx={{ alignItems: 'center', py: 6 }}>
      <Typography component="h1" variant="h5">
        로그인
      </Typography>
      <Typography color="text.secondary">방문 기록을 남기려면 로그인하세요.</Typography>
      {clientId ? (
        <GoogleOAuthProvider clientId={clientId}>
          <GoogleLogin
            onSuccess={({ credential }) => {
              setGoogleFailed(!credential);
              if (credential) signIn.mutate(credential);
            }}
            onError={() => setGoogleFailed(true)}
          />
        </GoogleOAuthProvider>
      ) : (
        <Alert severity="info">Google 로그인이 아직 설정되지 않았습니다.</Alert>
      )}
      {(googleFailed || signIn.isError) && (
        <Alert severity="error">로그인하지 못했습니다. 잠시 후 다시 시도해 주세요.</Alert>
      )}
    </Stack>
  );
}
