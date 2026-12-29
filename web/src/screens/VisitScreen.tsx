import {
  Button,
  Chip,
  Link as MuiLink,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import { Link, useParams } from 'react-router-dom';
import { QueryState } from '../components/QueryState';
import { formatDate } from '../gyms/format';
import { GradeDot } from '../gyms/GradeDot';
import { climbResult, useVisit, visitSummary } from '../visits/visits';

export function VisitScreen() {
  const id = Number(useParams().id);
  return (
    <QueryState query={useVisit(id)} notFound="기록을 찾을 수 없습니다.">
      {(visit) => (
        <Stack spacing={2}>
          <div>
            <Typography component="h1" variant="h5">
              {formatDate(visit.visitedOn)}
            </Typography>
            <MuiLink component={Link} to={`/gyms/${visit.gym.id}`}>
              {visit.gym.name}
            </MuiLink>
          </div>
          <Typography>{visitSummary(visit)}</Typography>
          <List disablePadding>
            {visit.climbs.map((climb) => (
              <ListItem key={climb.id} divider disableGutters sx={{ gap: 1.5 }}>
                <GradeDot color={climb.gradeColor} />
                <ListItemText
                  primary={climb.gradeName}
                  secondary={[climb.attempts && `${climb.attempts}회 시도`, climb.memo]
                    .filter(Boolean)
                    .join(' · ')}
                />
                <Chip
                  size="small"
                  color={climb.completed ? 'primary' : 'default'}
                  label={climbResult(climb)}
                />
              </ListItem>
            ))}
          </List>
          {visit.memo && (
            <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {visit.memo}
            </Typography>
          )}
          <Button component={Link} to="/visits" variant="outlined">
            내 기록 보기
          </Button>
        </Stack>
      )}
    </QueryState>
  );
}
