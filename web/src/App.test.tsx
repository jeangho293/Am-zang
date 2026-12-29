import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, it, vi } from 'vitest';
import { App } from './App';
import type { Me } from './auth/useAuth';

const climber: Me = { id: 1, email: 'climber@example.com', nickname: '클라이머 김', role: 'user' };

function open(path: string, me: Me | null) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url === '/api/auth/logout') return new Response(null, { status: 204 });
      if (url !== '/api/auth/me') return Response.json([]);
      return me ? Response.json(me) : new Response(null, { status: 401 });
    }),
  );
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const heading = (name: string) => screen.findByRole('heading', { name });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('암장 화면은 로그인 없이 열린다', async () => {
    open('/', null);
    await heading('암장 찾기');
  });

  it('로그인하지 않고 내 기록을 열면 로그인 화면으로 간다', async () => {
    open('/visits', null);
    await heading('로그인');
  });

  it('하단 메뉴로 이동한다', async () => {
    open('/gyms', climber);
    await userEvent.click(screen.getByRole('link', { name: '기록 추가' }));
    await heading('기록 추가');
  });

  it('일반 사용자에게 관리자 화면을 열지 않는다', async () => {
    open('/admin/gyms', climber);
    await screen.findByText('관리자만 볼 수 있는 화면입니다.');
  });

  it('관리자에게는 관리자 화면을 연다', async () => {
    open('/admin/gyms', { ...climber, role: 'admin' });
    await heading('암장 관리');
  });

  it('로그아웃하면 로그인 화면으로 간다', async () => {
    open('/me', climber);
    await userEvent.click(await screen.findByRole('button', { name: '로그아웃' }));
    await heading('로그인');
  });
});
