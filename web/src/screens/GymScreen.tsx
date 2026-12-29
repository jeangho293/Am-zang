import {
  Alert,
  Button,
  Chip,
  Link as ExternalLink,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QueryState } from '../components/QueryState';
import {
  formatDate,
  formatHours,
  formatVRange,
  formatWon,
  hoursOn,
  today,
  WEEK_ORDER,
  weekdayOf,
  WEEKDAYS,
} from '../gyms/format';
import { GradeDot } from '../gyms/GradeDot';
import { type CheckItem, type Gym, PARKING_LABELS, PRICE_LABELS, useGym } from '../gyms/gyms';

export function GymScreen() {
  const id = Number(useParams().id);
  return (
    <QueryState query={useGym(id)} notFound="암장을 찾을 수 없습니다.">
      {(gym) => <GymDetail gym={gym} />}
    </QueryState>
  );
}

interface SectionProps {
  title: string;
  /** 값이 없거나 확실하지 않으면 제목 옆에 알립니다. */
  unsure?: boolean;
  children?: ReactNode;
}

function Section({ title, unsure = false, children }: SectionProps) {
  return (
    <Stack component="section" spacing={1} aria-label={title}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
        {unsure && <Chip size="small" color="warning" variant="outlined" label="확인 필요" />}
      </Stack>
      {children}
    </Stack>
  );
}

function GymDetail({ gym }: { gym: Gym }) {
  const unsure = (item: CheckItem) => gym.needsCheck.includes(item);
  const todayWeekday = weekdayOf(today());
  const grades = gym.grades.filter(({ active }) => active);
  const mapUrl =
    gym.mapUrl ?? `https://map.kakao.com/link/search/${encodeURIComponent(gym.address)}`;

  return (
    <Stack spacing={3}>
      <div>
        <Typography component="h1" variant="h5">
          {gym.name}
        </Typography>
        <Typography color="text.secondary">{gym.region}</Typography>
      </div>
      {gym.status !== 'open' && (
        <Alert severity="warning">
          {gym.status === 'closed' ? '폐업한 암장입니다.' : '임시 휴업 중입니다.'}
        </Alert>
      )}
      <Typography variant="body2" color="text.secondary">
        정보 확인: {formatDate(gym.verifiedOn)}
        {gym.needsCheck.length > 0 && ' (“확인 필요” 항목 제외)'}
      </Typography>
      <Button component={Link} to={`/visits/new?gymId=${gym.id}`} variant="contained" size="large">
        여기 기록하기
      </Button>

      <Section title="위치">
        <Typography>{gym.address}</Typography>
        <Stack direction="row" spacing={2}>
          <ExternalLink href={mapUrl} target="_blank" rel="noreferrer">
            지도 보기
          </ExternalLink>
          {gym.websiteUrl && (
            <ExternalLink href={gym.websiteUrl} target="_blank" rel="noreferrer">
              홈페이지
            </ExternalLink>
          )}
        </Stack>
      </Section>

      {(gym.phone || unsure('phone')) && (
        <Section title="전화번호" unsure={unsure('phone')}>
          {gym.phone && <ExternalLink href={`tel:${gym.phone}`}>{gym.phone}</ExternalLink>}
        </Section>
      )}

      <Section title="영업시간" unsure={unsure('hours') || gym.hours.length === 0}>
        {gym.hours.length > 0 && (
          <Table size="small">
            <TableBody>
              {WEEK_ORDER.map((weekday) => (
                <TableRow key={weekday} selected={weekday === todayWeekday}>
                  <TableCell component="th" scope="row">
                    {WEEKDAYS[weekday]}
                    {weekday === todayWeekday && ' (오늘)'}
                  </TableCell>
                  <TableCell>{formatHours(hoursOn(gym.hours, weekday))}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {gym.closureNote && <Typography variant="body2">{gym.closureNote}</Typography>}
      </Section>

      <Section title="비용" unsure={unsure('prices') || gym.prices.length === 0}>
        {gym.prices.length > 0 && (
          <Table size="small">
            <TableBody>
              {gym.prices.map((price, index) => (
                <TableRow key={index}>
                  <TableCell>
                    {price.name}
                    <Typography variant="body2" color="text.secondary">
                      {[PRICE_LABELS[price.kind], price.memo].filter(Boolean).join(' · ')}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">{formatWon(price.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Section>

      <Section title="주차" unsure={unsure('parking') || gym.parkingType === 'unknown'}>
        {gym.parkingType !== 'unknown' && (
          <Typography>{PARKING_LABELS[gym.parkingType]}</Typography>
        )}
        {gym.parkingMemo && <Typography variant="body2">{gym.parkingMemo}</Typography>}
      </Section>

      <Section title="난이도 (쉬운 순서)" unsure={unsure('grades') || grades.length === 0}>
        {grades.length > 0 && (
          <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
            {grades.map((grade) => (
              <Chip
                key={grade.id}
                variant="outlined"
                icon={<GradeDot color={grade.color} />}
                label={[grade.name, formatVRange(grade)].filter(Boolean).join(' ')}
              />
            ))}
          </Stack>
        )}
      </Section>
    </Stack>
  );
}
