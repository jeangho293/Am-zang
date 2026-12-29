import { Button, Card, CardActionArea, CardContent, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { QueryState } from '../components/QueryState';
import { formatDate } from '../gyms/format';
import { useVisits, visitSummary } from '../visits/visits';

export function VisitsScreen() {
  return (
    <Stack spacing={2}>
      <Typography component="h1" variant="h5">
        내 기록
      </Typography>
      <QueryState query={useVisits()}>
        {(visits) =>
          visits.length === 0 ? (
            <>
              <Typography color="text.secondary">아직 남긴 기록이 없습니다.</Typography>
              <Button component={Link} to="/visits/new" variant="outlined">
                첫 기록 남기기
              </Button>
            </>
          ) : (
            visits.map((visit) => (
              <Card key={visit.id} variant="outlined">
                <CardActionArea component={Link} to={`/visits/${visit.id}`}>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      {formatDate(visit.visitedOn)}
                    </Typography>
                    <Typography component="h2" sx={{ fontWeight: 700 }}>
                      {visit.gym.name}
                    </Typography>
                    <Typography variant="body2">{visitSummary(visit)}</Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))
          )
        }
      </QueryState>
    </Stack>
  );
}
