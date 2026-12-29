import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { todayInSeoul } from '../src/common/calendar-date';
import { GymGrade } from '../src/gyms/gym-grade.entity';
import { Gym } from '../src/gyms/gym.entity';
import { User } from '../src/users/user.entity';
import { Climb } from '../src/visits/climb.entity';
import { Visit } from '../src/visits/visit.entity';
import { createTestApp } from './create-test-app';

const profiles = {
  admin: { googleId: 'g-admin', email: 'admin@example.com', name: '관리자' },
  climber: { googleId: 'g-1', email: 'climber@example.com', name: '클라이머' },
  other: { googleId: 'g-2', email: 'other@example.com', name: '다른 사람' },
};

const gymInput = {
  name: '테스트 암장',
  region: '마포구',
  address: '서울 마포구 테스트로 1',
  phone: null,
  mapUrl: 'https://map.example.com/1',
  parkingType: 'paid',
  parkingMemo: '2시간 무료',
  closureNote: '설날 휴무',
  verifiedOn: '2026-01-02',
  needsCheck: ['prices'],
  hours: [
    { weekday: 1, closed: false, opensAt: '10:00', closesAt: '00:00' },
    { weekday: 0, closed: true },
  ],
  prices: [
    { kind: 'day', name: '일일권', amount: 20000 },
    { kind: 'rental', name: '암벽화', amount: 5000, memo: '양말 필수' },
  ],
  grades: [
    { name: '빨강', color: '#ff0000', vMin: 'VB', vMax: 'V0+' },
    { name: '검정', color: '#000000' },
  ],
};

describe('암장 등록부터 방문 기록까지', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    app = await createTestApp(profiles);
    dataSource = app.get(DataSource);
  });
  afterAll(() => app?.close());
  beforeEach(async () => {
    await dataSource.getRepository(Visit).deleteAll();
    await dataSource.getRepository(Gym).deleteAll();
    await dataSource.getRepository(User).deleteAll();
  });

  const anonymous = () => request(app.getHttpServer());

  async function signIn(credential: keyof typeof profiles) {
    const agent = request.agent(app.getHttpServer());
    await agent.post('/api/auth/google').send({ credential }).expect(200);
    return agent;
  }

  async function registerGym(input: object = gymInput) {
    const response = await (await signIn('admin')).post('/api/admin/gyms').send(input).expect(201);
    return response.body as { id: number; grades: { id: number; name: string }[] };
  }

  it('관리자가 등록한 암장을 누구나 보고, 로그인한 사람이 방문을 기록해 다시 본다', async () => {
    const { id: gymId } = await registerGym();

    const list = await anonymous().get('/api/gyms').expect(200);
    expect(list.body).toMatchObject([{ id: gymId, name: '테스트 암장', hours: [{}, {}] }]);

    const { body: gym } = await anonymous().get(`/api/gyms/${gymId}`).expect(200);
    expect(gym).toMatchObject({
      ...gymInput,
      hours: [
        { weekday: 0, closed: true, opensAt: null, closesAt: null },
        { weekday: 1, closed: false, opensAt: '10:00', closesAt: '00:00' },
      ],
    });

    const climber = await signIn('climber');
    const [red, black] = gym.grades;
    const created = await climber
      .post('/api/visits')
      .send({
        gymId,
        visitedOn: '2026-01-03',
        memo: '첫 방문',
        climbs: [
          { gradeId: red.id, completed: true, attempts: 1 },
          { gradeId: black.id, completed: false, memo: '마지막 홀드' },
          { gradeId: red.id, completed: true },
        ],
      })
      .expect(201);

    const expected = {
      id: created.body.id,
      visitedOn: '2026-01-03',
      memo: '첫 방문',
      gym: { id: gymId, name: '테스트 암장' },
      climbs: [
        { gradeName: '빨강', gradeColor: '#ff0000', completed: true, attempts: 1, memo: null },
        { gradeName: '검정', completed: false, attempts: null, memo: '마지막 홀드' },
        { gradeName: '빨강', completed: true, attempts: null },
      ],
    };
    expect(created.body).toMatchObject(expected);
    const detail = await climber.get(`/api/visits/${created.body.id}`).expect(200);
    expect(detail.body).toMatchObject(expected);
    const mine = await climber.get('/api/visits').expect(200);
    expect(mine.body).toMatchObject([expected]);
  });

  it('암장 등록은 관리자만 한다', async () => {
    await anonymous().post('/api/admin/gyms').send(gymInput).expect(401);
    await (await signIn('climber')).post('/api/admin/gyms').send(gymInput).expect(403);
    await (await signIn('climber')).get('/api/admin/gyms').expect(403);
    expect(await dataSource.getRepository(Gym).count()).toBe(0);
  });

  it('기록은 로그인한 본인만 본다', async () => {
    const gym = await registerGym();
    const visit = {
      gymId: gym.id,
      visitedOn: '2026-01-03',
      climbs: [{ gradeId: gym.grades[0].id, completed: true }],
    };
    await anonymous().get('/api/visits').expect(401);
    await anonymous().post('/api/visits').send(visit).expect(401);

    const { body } = await (await signIn('climber')).post('/api/visits').send(visit).expect(201);
    const other = await signIn('other');
    await other.get('/api/visits').expect(200, []);
    await other.get(`/api/visits/${body.id}`).expect(404);
  });

  it.each([
    ['이름이 공백', { name: '  ' }],
    ['링크가 http가 아님', { mapUrl: 'javascript:alert(1)' }],
    ['없는 요일', { hours: [{ weekday: 7, closed: true }] }],
    [
      '같은 요일이 두 번',
      {
        hours: [
          { weekday: 1, closed: true },
          { weekday: 1, closed: true },
        ],
      },
    ],
    ['영업일에 시각이 없음', { hours: [{ weekday: 1, closed: false }] }],
    [
      '여는 시각과 닫는 시각이 같음',
      { hours: [{ weekday: 1, closed: false, opensAt: '10:00', closesAt: '10:00' }] },
    ],
    ['가격이 음수', { prices: [{ kind: 'day', name: '일일권', amount: -1 }] }],
    ['색상 형식이 다름', { grades: [{ name: '빨강', color: 'red' }] }],
    ['V등급 형식이 다름', { grades: [{ name: '빨강', color: '#ff0000', vMin: '5.10a' }] }],
    ['모르는 확인 항목', { needsCheck: ['name'] }],
    ['다른 암장의 난이도', { grades: [{ id: 999_999, name: '빨강', color: '#ff0000' }] }],
    ['모르는 항목', { owner: 'x' }],
  ])('잘못된 암장은 거절한다: %s', async (_, change) => {
    const admin = await signIn('admin');
    await admin
      .post('/api/admin/gyms')
      .send({ ...gymInput, ...change })
      .expect(400);
    expect(await dataSource.getRepository(Gym).count()).toBe(0);
  });

  it('잘못된 기록은 거절하고 아무것도 남기지 않는다', async () => {
    const gym = await registerGym();
    const otherGym = await registerGym({ ...gymInput, name: '다른 암장' });
    const climber = await signIn('climber');
    const climbs = [{ gradeId: gym.grades[0].id, completed: true }];
    const tomorrow = todayInSeoul(new Date(Date.now() + 24 * 60 * 60 * 1000));
    const valid = { gymId: gym.id, visitedOn: '2026-01-03', climbs };

    for (const change of [
      { visitedOn: tomorrow },
      { visitedOn: '2026-02-30' },
      { climbs: [] },
      { climbs: [{ gradeId: gym.grades[0].id }] },
      { climbs: [{ ...climbs[0], attempts: 0 }] },
      { climbs: [...climbs, { gradeId: otherGym.grades[0].id, completed: true }] },
      { gymId: 999_999 },
    ]) {
      await climber
        .post('/api/visits')
        .send({ ...valid, ...change })
        .expect(400);
    }
    expect(await dataSource.getRepository(Visit).count()).toBe(0);
    expect(await dataSource.getRepository(Climb).count()).toBe(0);
  });

  it('관리자가 고치면 내용이 바뀌고, 뺀 난이도는 꺼지며, 과거 기록은 그대로다', async () => {
    const { id: gymId, grades } = await registerGym();
    const [red, black] = grades;
    const climber = await signIn('climber');
    const visit = {
      gymId,
      visitedOn: '2026-01-03',
      climbs: [{ gradeId: red.id, completed: true }],
    };
    const { body } = await climber.post('/api/visits').send(visit).expect(201);

    const changed = {
      ...gymInput,
      parkingMemo: undefined,
      needsCheck: [],
      hours: [{ weekday: 2, closed: false, opensAt: '09:00', closesAt: '22:00' }],
      prices: [{ kind: 'day', name: '일일권', amount: 25000 }],
      grades: [
        { id: black.id, name: '진한 검정', color: '#111111' },
        { name: '흰색', color: '#ffffff' },
      ],
    };
    const path = `/api/admin/gyms/${gymId}`;
    await climber.put(path).send(changed).expect(403);
    const admin = await signIn('admin');
    const { body: gym } = await admin.put(path).send(changed).expect(200);
    expect(gym).toMatchObject({ parkingMemo: null, needsCheck: [], status: 'open' });
    expect(gym.hours).toMatchObject([{ weekday: 2, opensAt: '09:00' }]);
    expect(gym.prices).toMatchObject([{ amount: 25000 }]);
    const active = gym.grades.filter((grade: GymGrade) => grade.active);
    expect(active).toMatchObject([{ id: black.id, name: '진한 검정' }, { name: '흰색' }]);
    expect(gym.grades).toHaveLength(3);

    const detail = await climber.get(`/api/visits/${body.id}`).expect(200);
    expect(detail.body.climbs).toMatchObject([{ gradeName: '빨강', gradeColor: '#ff0000' }]);
    await climber.post('/api/visits').send(visit).expect(400);
  });

  it('고치다 실패하면 원래대로 남는다', async () => {
    const { id } = await registerGym();
    const admin = await signIn('admin');
    const wrong = {
      ...gymInput,
      name: '바뀐 이름',
      prices: [],
      grades: [{ id: 999_999, name: 'x', color: '#ffffff' }],
    };
    await admin.put(`/api/admin/gyms/${id}`).send(wrong).expect(400);
    await admin.put('/api/admin/gyms/999999').send(gymInput).expect(404);
    const { body } = await anonymous().get(`/api/gyms/${id}`).expect(200);
    expect(body).toMatchObject({ name: '테스트 암장', prices: [{}, {}], grades: [{}, {}] });
  });

  it('폐업한 암장은 목록에서 빠지지만 상세와 기록은 남는다', async () => {
    const gym = await registerGym();
    await dataSource.getRepository(Gym).update(gym.id, { status: 'closed' });
    await anonymous().get('/api/gyms').expect(200, []);
    await anonymous().get(`/api/gyms/${gym.id}`).expect(200);
    const admin = await signIn('admin');
    expect((await admin.get('/api/admin/gyms').expect(200)).body).toHaveLength(1);
  });

  it('없는 암장은 404다', () => anonymous().get('/api/gyms/999999').expect(404));

  it('계정을 지우면 그 사람의 기록도 지워진다', async () => {
    const gym = await registerGym();
    const climber = await signIn('climber');
    await climber
      .post('/api/visits')
      .send({
        gymId: gym.id,
        visitedOn: '2026-01-03',
        climbs: [{ gradeId: gym.grades[0].id, completed: true }],
      })
      .expect(201);
    await dataSource.getRepository(User).delete({ googleId: 'g-1' });
    expect(await dataSource.getRepository(Climb).count()).toBe(0);
  });
});
