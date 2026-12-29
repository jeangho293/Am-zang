import Delete from '@mui/icons-material/Delete';
import {
  Alert,
  Button,
  Card,
  FormControlLabel,
  IconButton,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { type FormEvent, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { QueryState } from '../components/QueryState';
import { formatVRange, today } from '../gyms/format';
import { GradeDot } from '../gyms/GradeDot';
import { type Grade, type GymListItem, useGym, useGyms } from '../gyms/gyms';
import { useCreateVisit } from '../visits/visits';

interface Draft {
  key: number;
  grade: Grade;
  completed: boolean;
  attempts: string;
  memo: string;
}

export function VisitNewScreen() {
  return (
    <Stack spacing={2}>
      <Typography component="h1" variant="h5">
        기록 추가
      </Typography>
      <QueryState query={useGyms()}>{(gyms) => <VisitForm gyms={gyms} />}</QueryState>
    </Stack>
  );
}

function VisitForm({ gyms }: { gyms: GymListItem[] }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const createVisit = useCreateVisit();
  const nextKey = useRef(0);
  const [gymId, setGymId] = useState(() => {
    const requested = params.get('gymId');
    return gyms.some(({ id }) => String(id) === requested) ? requested! : '';
  });
  const [visitedOn, setVisitedOn] = useState(today);
  const [memo, setMemo] = useState('');
  const [climbs, setClimbs] = useState<Draft[]>([]);
  const gym = useGym(gymId ? Number(gymId) : null);

  const update = (key: number, change: Partial<Draft>) =>
    setClimbs((all) => all.map((climb) => (climb.key === key ? { ...climb, ...change } : climb)));

  const add = (grade: Grade) =>
    setClimbs((all) => [
      ...all,
      { key: nextKey.current++, grade, completed: true, attempts: '', memo: '' },
    ]);

  function submit(event: FormEvent) {
    event.preventDefault();
    createVisit.mutate(
      {
        gymId: Number(gymId),
        visitedOn,
        memo: memo.trim() || null,
        climbs: climbs.map((climb) => ({
          gradeId: climb.grade.id,
          completed: climb.completed,
          attempts: climb.attempts ? Number(climb.attempts) : null,
          memo: climb.memo.trim() || null,
        })),
      },
      { onSuccess: (visit) => navigate(`/visits/${visit.id}`, { replace: true }) },
    );
  }

  return (
    <Stack component="form" spacing={2} onSubmit={submit}>
      <TextField
        select
        required
        label="암장"
        value={gymId}
        onChange={(event) => {
          setGymId(event.target.value);
          // 난이도는 암장마다 다르므로 고른 문제를 비웁니다.
          setClimbs([]);
        }}
        slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}
      >
        <option value="">암장을 고르세요</option>
        {gyms.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </TextField>
      <TextField
        required
        type="date"
        label="날짜"
        value={visitedOn}
        onChange={(event) => setVisitedOn(event.target.value)}
        slotProps={{ htmlInput: { max: today() }, inputLabel: { shrink: true } }}
      />

      {gymId && (
        <QueryState query={gym} notFound="암장을 찾을 수 없습니다.">
          {({ grades }) => <GradeButtons grades={grades.filter((g) => g.active)} onPick={add} />}
        </QueryState>
      )}

      <Stack component="ol" spacing={1} sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {climbs.map((climb, index) => (
          <Card
            key={climb.key}
            component="li"
            variant="outlined"
            aria-label={`${index + 1}번 문제 ${climb.grade.name}`}
            sx={{ p: 1.5 }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <GradeDot color={climb.grade.color} />
              <Typography sx={{ flex: 1 }}>{climb.grade.name}</Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={climb.completed}
                    onChange={(_, completed) => update(climb.key, { completed })}
                  />
                }
                label="완등"
              />
              <IconButton
                aria-label="문제 지우기"
                onClick={() => setClimbs((all) => all.filter(({ key }) => key !== climb.key))}
              >
                <Delete />
              </IconButton>
            </Stack>
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <TextField
                type="number"
                size="small"
                label="시도 횟수"
                value={climb.attempts}
                onChange={(event) => update(climb.key, { attempts: event.target.value })}
                slotProps={{ htmlInput: { min: 1, max: 999, step: 1, inputMode: 'numeric' } }}
                sx={{ width: 110 }}
              />
              <TextField
                size="small"
                label="문제 메모"
                value={climb.memo}
                onChange={(event) => update(climb.key, { memo: event.target.value })}
                slotProps={{ htmlInput: { maxLength: 500 } }}
                sx={{ flex: 1 }}
              />
            </Stack>
          </Card>
        ))}
      </Stack>

      <TextField
        multiline
        minRows={2}
        label="방문 메모"
        value={memo}
        onChange={(event) => setMemo(event.target.value)}
        slotProps={{ htmlInput: { maxLength: 1000 } }}
      />
      {createVisit.isError && (
        <Alert severity="error">
          저장하지 못했습니다. 입력한 내용은 그대로 있으니 다시 시도해 주세요.
        </Alert>
      )}
      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={!gymId || climbs.length === 0}
        loading={createVisit.isPending}
      >
        저장
      </Button>
    </Stack>
  );
}

function GradeButtons({ grades, onPick }: { grades: Grade[]; onPick: (grade: Grade) => void }) {
  if (grades.length === 0) {
    return <Alert severity="info">난이도 색상표가 없어 아직 기록할 수 없는 암장입니다.</Alert>;
  }
  return (
    <div>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        푼 문제의 난이도를 누르면 하나씩 추가됩니다.
      </Typography>
      <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
        {grades.map((grade) => (
          <Button
            key={grade.id}
            variant="outlined"
            color="inherit"
            startIcon={<GradeDot color={grade.color} />}
            onClick={() => onPick(grade)}
          >
            {[grade.name, formatVRange(grade)].filter(Boolean).join(' ')}
          </Button>
        ))}
      </Stack>
    </div>
  );
}
