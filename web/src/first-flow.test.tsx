import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { App } from './App';
import { today } from './gyms/format';
import type { GymInput } from './gyms/gyms';
import type { NewVisit } from './visits/visits';

/** 등록한 것을 기억했다가 돌려주는 가짜 서버입니다. 저장 규칙은 API 테스트에서 확인합니다. */
function fakeServer(role: 'user' | 'admin' = 'admin') {
  const gyms: object[] = [];
  const visits: object[] = [];
  const sent: { gym?: GymInput; visit?: NewVisit } = {};
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      const body = init?.body ? JSON.parse(init.body as string) : undefined;
      if (url === '/api/auth/me') {
        return Response.json({ id: 1, email: 'a@example.com', nickname: '클라이머', role });
      }
      if (url === '/api/admin/gyms' && init?.method === 'POST') {
        sent.gym = body;
        const grades = body.grades.map((grade: object, index: number) => ({
          ...grade,
          id: 100 + index,
          active: true,
        }));
        gyms.push({ ...body, id: 1, status: 'open', grades });
        return Response.json(gyms[0], { status: 201 });
      }
      if (url === '/api/visits' && init?.method === 'POST') {
        sent.visit = body;
        const climbs = (body as NewVisit).climbs.map((climb, index) => ({
          ...climb,
          id: index,
          gradeName: sent.gym!.grades[climb.gradeId - 100].name,
          gradeColor: sent.gym!.grades[climb.gradeId - 100].color,
        }));
        visits.push({ ...body, id: 7, gym: { id: 1, name: sent.gym!.name }, climbs });
        return Response.json(visits[0], { status: 201 });
      }
      if (url === '/api/gyms' || url === '/api/admin/gyms') return Response.json(gyms);
      if (url === '/api/gyms/1') return Response.json(gyms[0]);
      if (url === '/api/visits') return Response.json(visits);
      return new Response(null, { status: 404 });
    }),
  );
  return sent;
}

function open(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('암장을 등록하고, 상세에서 방문을 기록하고, 내 기록에서 본다', async () => {
  const user = userEvent.setup();
  const sent = fakeServer();
  open('/admin/gyms');

  await user.click(await screen.findByRole('link', { name: '암장 등록' }));
  await user.type(screen.getByLabelText(/^이름/), '테스트 암장');
  await user.type(screen.getByLabelText(/^지역/), '마포구');
  await user.type(screen.getByLabelText(/^주소/), '서울 마포구 1');

  const monday = within(screen.getByRole('group', { name: '월요일' }));
  await user.selectOptions(monday.getByLabelText('월요일'), '영업');
  fireEvent.change(monday.getByLabelText(/여는 시각/), { target: { value: '10:00' } });
  fireEvent.change(monday.getByLabelText(/닫는 시각/), { target: { value: '00:00' } });
  const sunday = within(screen.getByRole('group', { name: '일요일' }));
  await user.selectOptions(sunday.getByLabelText('일요일'), '휴무');

  await user.click(screen.getByRole('button', { name: '이용권 추가' }));
  await user.type(screen.getByLabelText(/^이용권 이름/), '평일권');
  await user.type(screen.getByLabelText(/^금액/), '20000');
  await user.selectOptions(screen.getByLabelText('주차 구분'), '유료 주차');
  for (const name of ['빨강', '검정']) {
    await user.click(screen.getByRole('button', { name: '난이도 추가' }));
    await user.type(screen.getAllByLabelText(/^난이도 이름/).at(-1)!, name);
  }
  await user.click(screen.getByRole('button', { name: '등록' }));

  await screen.findByRole('heading', { name: '테스트 암장' });
  screen.getByText('10:00~24:00');
  screen.getByText('20,000원');
  screen.getByText('유료 주차');
  expect(sent.gym).toMatchObject({
    phone: null,
    verifiedOn: today(),
    hours: [
      { weekday: 0, closed: true, opensAt: null, closesAt: null },
      { weekday: 1, closed: false, opensAt: '10:00', closesAt: '00:00' },
    ],
    prices: [{ kind: 'day', name: '평일권', amount: 20000, memo: null }],
    grades: [{ name: '빨강' }, { name: '검정' }],
  });

  await user.click(screen.getByRole('link', { name: '여기 기록하기' }));
  const save = await screen.findByRole('button', { name: '저장' });
  expect(save).toHaveProperty('disabled', true);
  await user.click(await screen.findByRole('button', { name: '빨강' }));
  await user.click(screen.getByRole('button', { name: '검정' }));
  const first = within(screen.getByRole('listitem', { name: '1번 문제 빨강' }));
  await user.type(first.getByLabelText('시도 횟수'), '1');
  const second = within(screen.getByRole('listitem', { name: '2번 문제 검정' }));
  await user.click(second.getByLabelText('완등'));
  await user.click(save);

  await screen.findByText('2문제 중 1개 완등');
  screen.getByText('플래시');
  screen.getByText('미완등');
  expect(sent.visit).toEqual({
    gymId: 1,
    visitedOn: today(),
    memo: null,
    climbs: [
      { gradeId: 100, completed: true, attempts: 1, memo: null },
      { gradeId: 101, completed: false, attempts: null, memo: null },
    ],
  });

  await user.click(screen.getByRole('link', { name: '내 기록 보기' }));
  await screen.findByRole('heading', { name: '테스트 암장' });
}, 20_000);

it('이름과 지역으로 암장을 찾고, 모르는 정보는 확인 필요로 보여 준다', async () => {
  const base = { hours: [], parkingType: 'unknown', status: 'open', needsCheck: [] };
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json([
        { ...base, id: 1, name: '가 암장', region: '마포구' },
        {
          ...base,
          id: 2,
          name: '나 암장',
          region: '성동구',
          // 값이 있어도 확인 필요로 표시한 항목은 값을 보여 주지 않습니다.
          parkingType: 'free',
          needsCheck: ['parking'],
        },
      ]),
    ),
  );
  const user = userEvent.setup();
  open('/gyms');

  await screen.findByRole('heading', { name: '가 암장' });
  expect(screen.getAllByText('오늘 확인 필요 · 주차 확인 필요')).toHaveLength(2);
  await user.type(screen.getByLabelText('이름 검색'), '나암장');
  expect(screen.queryByRole('heading', { name: '가 암장' })).toBeNull();
  screen.getByRole('heading', { name: '나 암장' });

  await user.clear(screen.getByLabelText('이름 검색'));
  await user.click(screen.getByLabelText('지역'));
  await user.click(await screen.findByRole('option', { name: '마포구' }));
  expect(screen.queryByRole('heading', { name: '나 암장' })).toBeNull();
});

it('저장에 실패하면 입력을 남기고 알린다', async () => {
  const user = userEvent.setup();
  fakeServer();
  open('/admin/gyms/new');
  await user.type(await screen.findByLabelText(/^이름/), '테스트 암장');
  await user.type(screen.getByLabelText(/^지역/), '마포구');
  await user.type(screen.getByLabelText(/^주소/), '서울 마포구 1');
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(null, { status: 500 })),
  );
  await user.click(screen.getByRole('button', { name: '등록' }));
  await screen.findByText(/저장하지 못했습니다/);
  expect(screen.getByLabelText(/^이름/)).toHaveProperty('value', '테스트 암장');
});

it('확인 필요 항목을 표시하고, 관리자가 값을 넣어 해제한다', async () => {
  const user = userEvent.setup();
  const gym = {
    id: 1,
    name: '테스트 암장',
    region: '마포구',
    address: '서울 마포구 1',
    phone: null,
    mapUrl: null,
    websiteUrl: null,
    parkingType: 'free',
    parkingMemo: null,
    closureNote: null,
    status: 'open',
    verifiedOn: '2026-01-02',
    needsCheck: ['prices', 'grades'],
    hours: [1, 2, 3, 4, 5, 6, 0].map((weekday) => ({
      weekday,
      closed: false,
      opensAt: '10:00',
      closesAt: '23:00',
    })),
    prices: [],
    grades: [
      { id: 5, name: '빨강', color: '#ff0000', vMin: 'V1', vMax: null, active: true },
      { id: 6, name: '옛 색', color: '#00ff00', vMin: null, vMax: null, active: false },
    ],
  };
  const sent: { gym?: GymInput } = {};
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      if (url === '/api/auth/me') return Response.json({ id: 1, nickname: 'a', role: 'admin' });
      if (url === '/api/admin/gyms') return Response.json([gym]);
      if (init?.method === 'PUT') Object.assign(gym, (sent.gym = JSON.parse(init.body as string)));
      return Response.json(gym);
    }),
  );
  open('/admin/gyms');

  await user.click(await screen.findByRole('link', { name: /확인 필요: 비용, 난이도/ }));
  await user.click(await screen.findByRole('button', { name: '이용권 추가' }));
  await user.type(screen.getByLabelText(/^이용권 이름/), '일일권');
  await user.type(screen.getByLabelText(/^금액/), '22000');
  await user.click(screen.getByLabelText('비용 확인 필요'));
  await user.click(screen.getByRole('button', { name: '저장' }));

  await screen.findByRole('heading', { name: '테스트 암장' });
  expect(within(screen.getByRole('region', { name: '비용' })).queryByText('확인 필요')).toBeNull();
  within(screen.getByRole('region', { name: '비용' })).getByText('22,000원');
  within(screen.getByRole('region', { name: /난이도/ })).getByText('확인 필요');
  expect(sent.gym).toMatchObject({
    needsCheck: ['grades'],
    verifiedOn: today(),
    prices: [{ amount: 22000 }],
    grades: [{ id: 5, name: '빨강' }],
  });
  expect(sent.gym!.hours).toHaveLength(7);
}, 20_000);
