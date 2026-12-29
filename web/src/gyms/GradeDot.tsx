import { Box } from '@mui/material';

/** 색은 장식이고, 이름은 항상 옆에 글자로 함께 적습니다. */
export const GradeDot = ({ color }: { color: string }) => (
  <Box
    aria-hidden
    component="span"
    sx={{
      display: 'inline-block',
      flexShrink: 0,
      width: 20,
      height: 20,
      borderRadius: '50%',
      bgcolor: color,
      border: '1px solid rgba(0, 0, 0, 0.3)',
    }}
  />
);
