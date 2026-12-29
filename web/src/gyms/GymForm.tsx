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
import { useNavigate } from 'react-router-dom';
import { hoursOn, today, WEEK_ORDER, WEEKDAYS } from './format';
import {
  CHECK_LABELS,
  type CheckItem,
  type Gym,
  type GymStatus,
  PARKING_LABELS,
  type ParkingType,
  PRICE_LABELS,
  type PriceKind,
  STATUS_LABELS,
  useSaveGym,
} from './gyms';

type DayState = 'unknown' | 'open' | 'closed';
type DayDraft = { state: DayState; opensAt: string; closesAt: string };
type PriceDraft = { key: number; kind: PriceKind; name: string; amount: string; memo: string };
type GradeDraft = {
  key: number;
  id?: number;
  name: string;
  color: string;
  vMin: string;
  vMax: string;
};

const nativeSelect = { select: { native: true }, inputLabel: { shrink: true } };
const vGradeInput = {
  htmlInput: { pattern: 'V(B|[0-9]|1[0-7])[+\\-]?', title: '예: VB, V0, V0+, V3' },
  // 칸이 좁아 이름표가 잘리지 않도록 항상 위에 작게 둡니다.
  inputLabel: { shrink: true },
};

/** 등록과 수정에 함께 씁니다. gym을 넘기면 그 값에서 시작해 고칩니다. */
export function GymForm({ gym }: { gym?: Gym }) {
  const navigate = useNavigate();
  const saveGym = useSaveGym(gym?.id);
  const [basic, setBasic] = useState({
    name: gym?.name ?? '',
    region: gym?.region ?? '',
    address: gym?.address ?? '',
    phone: gym?.phone ?? '',
    mapUrl: gym?.mapUrl ?? '',
    websiteUrl: gym?.websiteUrl ?? '',
    parkingMemo: gym?.parkingMemo ?? '',
    closureNote: gym?.closureNote ?? '',
  });
  const [parkingType, setParkingType] = useState<ParkingType>(gym?.parkingType ?? 'unknown');
  const [status, setStatus] = useState<GymStatus>(gym?.status ?? 'open');
  // 고치러 들어왔다면 보통 방금 확인한 것이므로 오늘로 시작합니다.
  const [verifiedOn, setVerifiedOn] = useState(today);
  const [needsCheck, setNeedsCheck] = useState<CheckItem[]>(gym?.needsCheck ?? []);
  const [days, setDays] = useState<DayDraft[]>(
    WEEKDAYS.map((_, weekday) => {
      const day = gym && hoursOn(gym.hours, weekday);
      if (!day) return { state: 'unknown', opensAt: '', closesAt: '' };
      return {
        state: day.closed ? 'closed' : 'open',
        opensAt: day.opensAt ?? '',
        closesAt: day.closesAt ?? '',
      };
    }),
  );
  const [prices, setPrices] = useState<PriceDraft[]>(() =>
    (gym?.prices ?? []).map(({ kind, name, amount, memo }, key) => ({
      key,
      kind,
      name,
      amount: String(amount),
      memo: memo ?? '',
    })),
  );
  const [grades, setGrades] = useState<GradeDraft[]>(() =>
    (gym?.grades ?? [])
      .filter(({ active }) => active)
      .map(({ id, name, color, vMin, vMax }, key) => ({
        key,
        id,
        name,
        color,
        vMin: vMin ?? '',
        vMax: vMax ?? '',
      })),
  );
  const nextKey = useRef(prices.length + grades.length);

  const updateDay = (weekday: number, change: Partial<DayDraft>) =>
    setDays((all) => all.map((day, index) => (index === weekday ? { ...day, ...change } : day)));
  const updatePrice = (key: number, change: Partial<PriceDraft>) =>
    setPrices((all) => all.map((row) => (row.key === key ? { ...row, ...change } : row)));
  const updateGrade = (key: number, change: Partial<GradeDraft>) =>
    setGrades((all) => all.map((row) => (row.key === key ? { ...row, ...change } : row)));

  const sameTime = days.some(
    ({ state, opensAt, closesAt }) => state === 'open' && opensAt !== '' && opensAt === closesAt,
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    const optional = (value: string) => value.trim() || null;
    saveGym.mutate(
      {
        name: basic.name.trim(),
        region: basic.region.trim(),
        address: basic.address.trim(),
        phone: optional(basic.phone),
        mapUrl: optional(basic.mapUrl),
        websiteUrl: optional(basic.websiteUrl),
        parkingType,
        parkingMemo: optional(basic.parkingMemo),
        closureNote: optional(basic.closureNote),
        status,
        verifiedOn,
        needsCheck,
        // 모르는 요일은 보내지 않아야 휴무와 구분됩니다.
        hours: days.flatMap(({ state, opensAt, closesAt }, weekday) => {
          if (state === 'unknown') return [];
          const closed = state === 'closed';
          return [
            {
              weekday,
              closed,
              opensAt: closed ? null : opensAt,
              closesAt: closed ? null : closesAt,
            },
          ];
        }),
        prices: prices.map(({ kind, name, amount, memo }) => ({
          kind,
          name: name.trim(),
          amount: Number(amount),
          memo: optional(memo),
        })),
        grades: grades.map(({ id, name, color, vMin, vMax }) => ({
          id,
          name: name.trim(),
          color,
          vMin: optional(vMin),
          vMax: optional(vMax),
        })),
      },
      { onSuccess: (saved) => navigate(`/gyms/${saved.id}`, { replace: true }) },
    );
  }

  const field = (key: keyof typeof basic, label: string, maxLength: number, props = {}) => (
    <TextField
      label={label}
      value={basic[key]}
      onChange={(event) => setBasic((all) => ({ ...all, [key]: event.target.value }))}
      slotProps={{ htmlInput: { maxLength } }}
      {...props}
    />
  );
  const unsureSwitch = (item: CheckItem) => (
    <FormControlLabel
      control={
        <Switch
          checked={needsCheck.includes(item)}
          onChange={(_, checked) =>
            setNeedsCheck((all) =>
              checked ? [...all, item] : all.filter((other) => other !== item),
            )
          }
        />
      }
      label={`${CHECK_LABELS[item]} 확인 필요`}
    />
  );
  // 공백만 적으면 서버가 거절하므로 저장 전에 막습니다.
  const blank = [
    basic.name,
    basic.region,
    basic.address,
    ...prices.map(({ name }) => name),
    ...grades.map(({ name }) => name),
  ].some((value) => !value.trim());

  return (
    <Stack component="form" spacing={2} onSubmit={submit}>
      <Typography component="h1" variant="h5">
        {gym ? '암장 정보 수정' : '암장 등록'}
      </Typography>
      {gym && (
        <TextField
          select
          label="운영 상태"
          value={status}
          onChange={(event) => setStatus(event.target.value as GymStatus)}
          slotProps={nativeSelect}
        >
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </TextField>
      )}
      {field('name', '이름', 100, { required: true })}
      {field('region', '지역', 30, { required: true, placeholder: '예: 마포구' })}
      {field('address', '주소', 255, { required: true })}
      {field('phone', '전화번호', 30, { type: 'tel' })}
      {unsureSwitch('phone')}
      {field('mapUrl', '지도 링크', 500, { type: 'url', placeholder: 'https://' })}
      {field('websiteUrl', '홈페이지 또는 인스타그램', 500, {
        type: 'url',
        placeholder: 'https://',
      })}

      <Typography component="h2" variant="h6">
        영업시간
      </Typography>
      {unsureSwitch('hours')}
      {WEEK_ORDER.map((weekday) => {
        const day = days[weekday];
        const label = `${WEEKDAYS[weekday]}요일`;
        return (
          <Stack key={weekday} role="group" aria-label={label} direction="row" spacing={1}>
            <TextField
              select
              size="small"
              label={label}
              value={day.state}
              onChange={(event) => updateDay(weekday, { state: event.target.value as DayState })}
              slotProps={nativeSelect}
              sx={{ minWidth: 88 }}
            >
              <option value="unknown">모름</option>
              <option value="open">영업</option>
              <option value="closed">휴무</option>
            </TextField>
            {day.state === 'open' && (
              <>
                <TextField
                  required
                  type="time"
                  size="small"
                  label="여는 시각"
                  value={day.opensAt}
                  onChange={(event) => updateDay(weekday, { opensAt: event.target.value })}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ flex: 1 }}
                />
                <TextField
                  required
                  type="time"
                  size="small"
                  label="닫는 시각"
                  value={day.closesAt}
                  onChange={(event) => updateDay(weekday, { closesAt: event.target.value })}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ flex: 1 }}
                />
              </>
            )}
          </Stack>
        );
      })}
      <Button onClick={() => setDays((all) => all.map(() => ({ ...all[1] })))}>
        월요일과 모두 같게
      </Button>
      {sameTime && <Alert severity="warning">여는 시각과 닫는 시각이 같은 요일이 있습니다.</Alert>}
      {field('closureNote', '휴무 안내', 500, { placeholder: '예: 설날과 추석 당일 휴무' })}

      <Typography component="h2" variant="h6">
        비용
      </Typography>
      {unsureSwitch('prices')}
      {prices.map((price, index) => (
        <Card
          key={price.key}
          role="group"
          aria-label={`이용권 ${index + 1}`}
          variant="outlined"
          sx={{ p: 1.5 }}
        >
          <Stack spacing={1.5}>
            <Stack direction="row" spacing={1}>
              <TextField
                select
                size="small"
                label="종류"
                value={price.kind}
                onChange={(event) =>
                  updatePrice(price.key, { kind: event.target.value as PriceKind })
                }
                slotProps={nativeSelect}
              >
                {Object.entries(PRICE_LABELS).map(([kind, label]) => (
                  <option key={kind} value={kind}>
                    {label}
                  </option>
                ))}
              </TextField>
              <TextField
                required
                size="small"
                label="이용권 이름"
                value={price.name}
                onChange={(event) => updatePrice(price.key, { name: event.target.value })}
                slotProps={{ htmlInput: { maxLength: 50 } }}
                sx={{ flex: 1 }}
              />
              <IconButton
                aria-label="이용권 지우기"
                onClick={() => setPrices((all) => all.filter(({ key }) => key !== price.key))}
              >
                <Delete />
              </IconButton>
            </Stack>
            <Stack direction="row" spacing={1}>
              <TextField
                required
                type="number"
                size="small"
                label="금액(원)"
                value={price.amount}
                onChange={(event) => updatePrice(price.key, { amount: event.target.value })}
                slotProps={{ htmlInput: { min: 0, max: 100_000_000, step: 1 } }}
                sx={{ flex: 1 }}
              />
              <TextField
                size="small"
                label="비용 메모"
                value={price.memo}
                onChange={(event) => updatePrice(price.key, { memo: event.target.value })}
                slotProps={{ htmlInput: { maxLength: 200 } }}
                sx={{ flex: 1 }}
              />
            </Stack>
          </Stack>
        </Card>
      ))}
      <Button
        onClick={() =>
          setPrices((all) => [
            ...all,
            { key: nextKey.current++, kind: 'day', name: '', amount: '', memo: '' },
          ])
        }
      >
        이용권 추가
      </Button>

      <Typography component="h2" variant="h6">
        주차
      </Typography>
      {unsureSwitch('parking')}
      <TextField
        select
        label="주차 구분"
        value={parkingType}
        onChange={(event) => setParkingType(event.target.value as ParkingType)}
        slotProps={nativeSelect}
      >
        {Object.entries(PARKING_LABELS).map(([type, label]) => (
          <option key={type} value={type}>
            {label}
          </option>
        ))}
      </TextField>
      {field('parkingMemo', '주차 메모', 500, { placeholder: '예: 2시간 무료' })}

      <Typography component="h2" variant="h6">
        난이도 색상표
      </Typography>
      {unsureSwitch('grades')}
      <Typography variant="body2" color="text.secondary">
        쉬운 난이도부터 추가하세요. 색상표가 없으면 방문을 기록할 수 없습니다.
      </Typography>
      {grades.map((grade, index) => (
        <Stack
          key={grade.key}
          role="group"
          aria-label={`난이도 ${index + 1}`}
          direction="row"
          spacing={1}
        >
          <TextField
            type="color"
            size="small"
            label="색상"
            value={grade.color}
            onChange={(event) => updateGrade(grade.key, { color: event.target.value })}
            sx={{ width: 64 }}
          />
          <TextField
            required
            size="small"
            label="난이도 이름"
            value={grade.name}
            onChange={(event) => updateGrade(grade.key, { name: event.target.value })}
            slotProps={{ htmlInput: { maxLength: 30 } }}
            sx={{ flex: 2 }}
          />
          <TextField
            size="small"
            label="V 최소"
            value={grade.vMin}
            onChange={(event) => updateGrade(grade.key, { vMin: event.target.value })}
            slotProps={vGradeInput}
            sx={{ flex: 1 }}
          />
          <TextField
            size="small"
            label="V 최대"
            value={grade.vMax}
            onChange={(event) => updateGrade(grade.key, { vMax: event.target.value })}
            slotProps={vGradeInput}
            sx={{ flex: 1 }}
          />
          <IconButton
            aria-label="난이도 지우기"
            onClick={() => setGrades((all) => all.filter(({ key }) => key !== grade.key))}
          >
            <Delete />
          </IconButton>
        </Stack>
      ))}
      <Button
        onClick={() =>
          setGrades((all) => [
            ...all,
            { key: nextKey.current++, name: '', color: '#e53935', vMin: '', vMax: '' },
          ])
        }
      >
        난이도 추가
      </Button>

      <TextField
        required
        type="date"
        label="정보 확인 날짜"
        value={verifiedOn}
        onChange={(event) => setVerifiedOn(event.target.value)}
        slotProps={{ htmlInput: { max: today() }, inputLabel: { shrink: true } }}
      />
      {saveGym.isError && (
        <Alert severity="error">
          저장하지 못했습니다. 입력한 내용은 그대로 있으니 확인하고 다시 시도해 주세요.
        </Alert>
      )}
      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={blank || sameTime}
        loading={saveGym.isPending}
      >
        {gym ? '저장' : '등록'}
      </Button>
    </Stack>
  );
}
