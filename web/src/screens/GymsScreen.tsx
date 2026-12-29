import {
  Card,
  CardActionArea,
  CardContent,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QueryState } from '../components/QueryState';
import { formatHours, hoursOn, today, weekdayOf } from '../gyms/format';
import { type GymListItem, PARKING_LABELS, useGyms } from '../gyms/gyms';

export function GymsScreen() {
  return (
    <Stack spacing={2}>
      <Typography component="h1" variant="h5">
        암장 찾기
      </Typography>
      <QueryState query={useGyms()}>{(gyms) => <GymList gyms={gyms} />}</QueryState>
    </Stack>
  );
}

function GymList({ gyms }: { gyms: GymListItem[] }) {
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('');
  const regions = [...new Set(gyms.map((gym) => gym.region))].sort((a, b) => a.localeCompare(b));
  const keyword = search.replaceAll(' ', '').toLowerCase();
  const found = gyms.filter(
    (gym) =>
      (!region || gym.region === region) &&
      gym.name.replaceAll(' ', '').toLowerCase().includes(keyword),
  );
  const weekday = weekdayOf(today());

  if (gyms.length === 0) {
    return <Typography color="text.secondary">아직 등록된 암장이 없습니다.</Typography>;
  }
  return (
    <>
      <Stack direction="row" spacing={1}>
        <TextField
          label="이름 검색"
          type="search"
          size="small"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          sx={{ flex: 1 }}
        />
        <TextField
          select
          label="지역"
          size="small"
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          sx={{ width: 130 }}
        >
          <MenuItem value="">전체</MenuItem>
          {regions.map((name) => (
            <MenuItem key={name} value={name}>
              {name}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      {found.length === 0 && (
        <Typography color="text.secondary">조건에 맞는 암장이 없습니다.</Typography>
      )}
      {found.map((gym) => (
        <Card key={gym.id} variant="outlined">
          <CardActionArea component={Link} to={`/gyms/${gym.id}`}>
            <CardContent>
              <Typography component="h2" sx={{ fontWeight: 700 }}>
                {gym.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {gym.region}
                {gym.status === 'suspended' && ' · 임시 휴업'}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                오늘{' '}
                {gym.needsCheck.includes('hours')
                  ? '확인 필요'
                  : formatHours(hoursOn(gym.hours, weekday))}{' '}
                · {PARKING_LABELS[gym.needsCheck.includes('parking') ? 'unknown' : gym.parkingType]}
              </Typography>
            </CardContent>
          </CardActionArea>
        </Card>
      ))}
    </>
  );
}
