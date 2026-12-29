import { Typography } from '@mui/material';

/** 다음 작업에서 실제 화면으로 바뀔 자리입니다. */
export function PlaceholderScreen({ title }: { title: string }) {
  return (
    <>
      <Typography component="h1" variant="h5" gutterBottom>
        {title}
      </Typography>
      <Typography color="text.secondary">아직 준비 중인 화면입니다.</Typography>
    </>
  );
}
