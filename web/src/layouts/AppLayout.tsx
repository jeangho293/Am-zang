import AddCircle from '@mui/icons-material/AddCircle';
import CalendarMonth from '@mui/icons-material/CalendarMonth';
import Person from '@mui/icons-material/Person';
import Place from '@mui/icons-material/Place';
import {
  AppBar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Container,
  IconButton,
  Paper,
  Toolbar,
  Typography,
} from '@mui/material';
import { Link, Outlet, useLocation } from 'react-router-dom';

const tabs = [
  { to: '/gyms', label: '암장', icon: <Place /> },
  { to: '/visits/new', label: '기록 추가', icon: <AddCircle /> },
  { to: '/visits', label: '내 기록', icon: <CalendarMonth /> },
];

export function AppLayout() {
  const { pathname } = useLocation();
  // '/visits/new'가 '/visits'보다 먼저 오므로 더 구체적인 탭이 선택됩니다.
  const current = tabs.find(({ to }) => pathname === to || pathname.startsWith(`${to}/`));

  return (
    <Box sx={{ pb: 'calc(72px + env(safe-area-inset-bottom))' }}>
      <AppBar position="sticky" color="inherit" elevation={0}>
        <Toolbar>
          <Typography sx={{ flexGrow: 1, fontWeight: 700 }}>암장</Typography>
          <IconButton component={Link} to="/me" aria-label="내 정보" edge="end">
            <Person />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="sm" sx={{ py: 2 }}>
        <Outlet />
      </Container>
      <Paper
        component="nav"
        aria-label="주 메뉴"
        elevation={3}
        sx={{ position: 'fixed', inset: 'auto 0 0 0', pb: 'env(safe-area-inset-bottom)' }}
      >
        <BottomNavigation showLabels value={current?.to ?? false}>
          {tabs.map(({ to, label, icon }) => (
            <BottomNavigationAction
              key={to}
              component={Link}
              to={to}
              value={to}
              label={label}
              icon={icon}
            />
          ))}
        </BottomNavigation>
      </Paper>
    </Box>
  );
}
