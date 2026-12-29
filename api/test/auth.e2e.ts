import { Controller, Get, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Public, Roles } from '../src/auth/auth.decorators';
import { User } from '../src/users/user.entity';
import { createTestApp } from './create-test-app';

@Roles('admin')
@Controller('test-admin')
class TestAdminController {
  @Get()
  read() {
    return { ok: true };
  }

  @Public()
  @Get('mistake')
  mistake() {
    return { ok: true };
  }
}

const profiles = {
  climber: { googleId: 'g-1', email: 'climber@example.com', name: '클라이머 김' },
  renamed: { googleId: 'g-1', email: 'new@example.com', name: '다른 이름' },
  admin: { googleId: 'g-2', email: 'Admin@example.com', name: '관리자' },
  longName: { googleId: 'g-3', email: 'long@example.com', name: '🧗'.repeat(40) },
};

describe('로그인과 권한', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    app = await createTestApp(profiles, [TestAdminController]);
    dataSource = app.get(DataSource);
  });
  afterAll(() => app?.close());
  beforeEach(() => dataSource.getRepository(User).deleteAll());

  async function signIn(credential: keyof typeof profiles) {
    const agent = request.agent(app.getHttpServer());
    const response = await agent.post('/api/auth/google').send({ credential }).expect(200);
    return { agent, response };
  }

  it('로그인 없이 상태 확인이 된다', () =>
    request(app.getHttpServer()).get('/api/health').expect(200, { status: 'ok' }));

  it('로그인하지 않으면 401이다', () =>
    request(app.getHttpServer()).get('/api/auth/me').expect(401));

  it('위조한 쿠키는 401이다', () =>
    request(app.getHttpServer()).get('/api/auth/me').set('Cookie', 'session=fake').expect(401));

  it('확인되지 않은 토큰과 빈 요청을 거절한다', async () => {
    const server = app.getHttpServer();
    await request(server).post('/api/auth/google').send({ credential: 'unknown' }).expect(401);
    await request(server).post('/api/auth/google').send({}).expect(400);
  });

  it('첫 로그인에 가입하고, 로그아웃하면 끊긴다', async () => {
    const { agent, response } = await signIn('climber');
    expect(response.headers['set-cookie'][0]).toMatch(/HttpOnly.*SameSite=Lax/);

    const me = await agent.get('/api/auth/me').expect(200);
    expect(me.body).toEqual({
      id: expect.any(Number),
      email: 'climber@example.com',
      nickname: '클라이머 김',
      role: 'user',
    });

    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(401);
  });

  it('다시 로그인하면 같은 계정이고 별명은 유지한다', async () => {
    const first = await signIn('climber');
    const second = await signIn('renamed');
    expect(second.response.body).toEqual({ ...first.response.body, email: 'new@example.com' });
  });

  it('첫 로그인이 동시에 와도 계정은 하나다', async () => {
    await Promise.all([signIn('climber'), signIn('climber'), signIn('climber')]);
    expect(await dataSource.getRepository(User).count()).toBe(1);
  });

  it('긴 이름은 30자로 줄인다', async () => {
    const { response } = await signIn('longName');
    expect(response.body.nickname).toBe('🧗'.repeat(30));
  });

  it('관리자 API는 관리자만 부를 수 있다', async () => {
    await request(app.getHttpServer()).get('/api/test-admin').expect(401);
    await (await signIn('climber')).agent.get('/api/test-admin').expect(403);
    await (await signIn('admin')).agent.get('/api/test-admin').expect(200);
  });

  it('관리자 API에 Public을 잘못 붙여도 열리지 않는다', () =>
    request(app.getHttpServer()).get('/api/test-admin/mistake').expect(401));

  it('역할을 바꾸거나 계정을 지우면 바로 반영된다', async () => {
    const { agent, response } = await signIn('admin');
    const users = dataSource.getRepository(User);
    await users.update(response.body.id, { role: 'user' });
    await agent.get('/api/test-admin').expect(403);
    await users.delete(response.body.id);
    await agent.get('/api/auth/me').expect(401);
  });
});
