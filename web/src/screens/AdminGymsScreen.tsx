import { Button, List, ListItemButton, ListItemText, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { QueryState } from '../components/QueryState';
import { formatDate } from '../gyms/format';
import { CHECK_LABELS, STATUS_LABELS, useAdminGyms } from '../gyms/gyms';

export function AdminGymsScreen() {
  return (
    <Stack spacing={2}>
      <Typography component="h1" variant="h5">
        암장 관리
      </Typography>
      <Button component={Link} to="/admin/gyms/new" variant="contained">
        암장 등록
      </Button>
      <QueryState query={useAdminGyms()}>
        {(gyms) => (
          <List disablePadding>
            {gyms.map((gym) => (
              <ListItemButton key={gym.id} component={Link} to={`/admin/gyms/${gym.id}`} divider>
                <ListItemText
                  primary={gym.name}
                  secondary={[
                    gym.status !== 'open' && STATUS_LABELS[gym.status],
                    `${formatDate(gym.verifiedOn)} 확인`,
                    gym.needsCheck.length > 0 &&
                      `확인 필요: ${gym.needsCheck.map((item) => CHECK_LABELS[item]).join(', ')}`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                />
              </ListItemButton>
            ))}
          </List>
        )}
      </QueryState>
    </Stack>
  );
}
