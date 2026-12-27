import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it } from 'vitest';
import { fail, fakeServer, ok } from '@/test/fakeServer';
import { AppProviders } from './AppProviders';
import { createServices } from './createServices';
import { routeObjects } from './router';

const loginReply = (role: string) =>
  ok({
    accessToken: 'a1',
    refreshToken: 'r1',
    userUuid: 'u1',
    role,
    email: 'a@b.c',
  });

async function open(path: string) {
  const services = createServices({ apiBaseUrl: '' }, null);
  await services.session.restore();
  const router = createMemoryRouter(routeObjects, { initialEntries: [path] });
  render(
    <AppProviders services={services}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return { router, user: userEvent.setup() };
}

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('이메일'), ' a@b.c ');
  await user.type(screen.getByLabelText('비밀번호'), 'pw-example');
  await user.click(screen.getByRole('button', { name: '로그인' }));
}

describe('로그인 화면', () => {
  it.each([
    ['PASSENGER', '굿데이택시', '/passenger'],
    ['DRIVER', '굿데이택시 기사', '/driver'],
  ])('%s를 자기 홈으로 보낸다', async (role, title, path) => {
    const sent = fakeServer(({ path }) =>
      path.endsWith('/login') ? loginReply(role) : new Error(),
    );
    const { router, user } = await open('/');
    await fillAndSubmit(user);
    expect(await screen.findByText(title)).toBeVisible();
    expect(router.state.location.pathname).toBe(path);
    expect(sent.filter(({ method }) => method === 'POST')).toHaveLength(1);
    expect(sent[0]?.body).toEqual({ email: 'a@b.c', password: 'pw-example' });
  });

  it('관리자는 들어오지 못한다', async () => {
    fakeServer(() => loginReply('ADMIN'));
    const { user } = await open('/login');
    await fillAndSubmit(user);
    expect(await screen.findByText('승객과 기사 계정으로만 이용할 수 있어요.')).toBeVisible();
    expect(sessionStorage).toHaveLength(0);
  });

  it('틀리면 안내하고 입력한 이메일을 남긴다', async () => {
    fakeServer(() => fail(401, { code: 'ACC004', message: '...' }));
    const { user } = await open('/login');
    await fillAndSubmit(user);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '이메일 또는 비밀번호가 올바르지 않아요.',
    );
    expect(screen.getByLabelText('이메일')).not.toHaveValue('');
    expect(screen.getByRole('button', { name: '로그인' })).toBeEnabled();
  });

  it('빈칸이면 서버에 보내지 않고 그 칸으로 옮긴다', async () => {
    const sent = fakeServer(() => loginReply('PASSENGER'));
    const { user } = await open('/login');
    await user.click(screen.getByRole('button', { name: '로그인' }));
    expect(screen.getByLabelText('이메일')).toHaveFocus();
    expect(screen.getByLabelText('이메일')).toHaveAccessibleDescription('이메일을 입력해 주세요.');
    expect(sent).toHaveLength(0);
  });

  it('처리하는 동안 두 번 눌러도 한 번만 보낸다', async () => {
    const reply = Promise.withResolvers<ReturnType<typeof ok>>();
    const sent = fakeServer(() => reply.promise);
    const { user } = await open('/login');
    await fillAndSubmit(user);
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toBeDisabled();
    reply.resolve(loginReply('PASSENGER'));
    await screen.findByRole('heading', { name: '오늘은 어디로 가세요?' });
    expect(sent.filter(({ method }) => method === 'POST')).toHaveLength(1);
  });
});

describe('회원가입', () => {
  const common = {
    이메일: 'new@b.co',
    비밀번호: 'Abcdef1!',
    이름: '김서연',
    '휴대폰 번호': '010-1234-5678',
    '슬랙 ID': 'U1',
  };
  const fill = async (user: ReturnType<typeof userEvent.setup>, values: Record<string, string>) => {
    for (const [label, value] of Object.entries(values))
      await user.type(screen.getByLabelText(label), value);
  };

  it('기사로 가입하면 차량까지 보내고 바로 로그인한다', async () => {
    const sent = fakeServer(({ path }) =>
      path.endsWith('/signup') ? { status: 201, body: { success: true, data: {} } } : loginReply('DRIVER'),
    );
    const { router, user } = await open('/signup');
    await user.click(screen.getByRole('radio', { name: '기사' }));
    await fill(user, {
      ...common,
      '차량 번호': '12가 3456',
      차종: '쏘나타',
      '차량 색상': '흰색',
    });
    await user.click(screen.getByRole('button', { name: '가입하기' }));
    await screen.findByText('굿데이택시 기사');
    expect(router.state.location.pathname).toBe('/driver');
    expect(sent[0]?.body).toEqual({
      email: 'new@b.co',
      password: 'Abcdef1!',
      name: '김서연',
      phone_number: '010-1234-5678',
      slack_id: 'U1',
      role: 'DRIVER',
      vehicle_number: '12가3456',
      vehicle_type: '쏘나타',
      vehicle_color: '흰색',
    });
  });

  it('이미 쓰는 이메일이면 알려 주고 적은 내용을 남긴다', async () => {
    const sent = fakeServer(() =>
      fail(409, { code: 'ACC001', message: '이미 사용 중인 이메일입니다' }),
    );
    const { user } = await open('/signup');
    await fill(user, common);
    await user.click(screen.getByRole('button', { name: '가입하기' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('이미 사용 중인 이메일입니다');
    expect(screen.getByLabelText('이름')).toHaveValue('김서연');
    expect(sent).toHaveLength(1);
  });

  it('틀린 칸이 있으면 보내지 않고 첫 칸으로 옮긴다', async () => {
    const sent = fakeServer(() => ok({}));
    const { user } = await open('/signup');
    await fill(user, { ...common, 비밀번호: 'short' });
    await user.click(screen.getByRole('button', { name: '가입하기' }));
    expect(screen.getByLabelText('비밀번호')).toHaveFocus();
    expect(sent).toHaveLength(0);
  });
});

describe('접근 제한', () => {
  const saved = (role: string) =>
    sessionStorage.setItem(
      'gooddaytaxi.session',
      JSON.stringify({ refreshToken: 'r0', user: { id: 'u1', role } }),
    );

  it('로그인하지 않으면 로그인 화면으로 보낸다', async () => {
    const { router } = await open('/driver');
    expect(router.state.location.pathname).toBe('/login');
  });

  it.each(['/driver', '/login', '/'])('승객이 %s를 열면 승객 홈으로 보낸다', async (path) => {
    saved('PASSENGER');
    fakeServer(() => ok({ accessToken: 'a1', refreshToken: 'r1' }));
    const { router } = await open(path);
    expect(router.state.location.pathname).toBe('/passenger');
  });

  it('로그아웃하면 저장값을 지우고 로그인 화면으로 간다', async () => {
    saved('DRIVER');
    fakeServer(() => ok({ accessToken: 'a1', refreshToken: 'r1' }));
    const { user } = await open('/driver/me');
    await user.click(screen.getByRole('button', { name: '로그아웃' }));
    expect(await screen.findByLabelText('이메일')).toBeVisible();
    expect(sessionStorage).toHaveLength(0);
  });

  it('탈퇴하면 로그인 화면으로 간다', async () => {
    saved('PASSENGER');
    const sent = fakeServer(() => ok({ accessToken: 'a1', refreshToken: 'r1' }));
    const { user } = await open('/passenger/me/leave');
    await user.click(screen.getByRole('button', { name: '탈퇴하기' }));
    expect(await screen.findByLabelText('이메일')).toBeVisible();
    expect(sent.some(({ method, path }) => method === 'DELETE' && path.endsWith('/me'))).toBe(true);
    expect(sessionStorage).toHaveLength(0);
  });

  it('서버에 닿지 못하면 다시 시도할 수 있다', async () => {
    saved('PASSENGER');
    fakeServer(() => new TypeError('Failed to fetch'));
    const { user } = await open('/passenger');
    fakeServer(() => ok({ accessToken: 'a1', refreshToken: 'r1' }));
    await user.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByRole('heading', { name: '오늘은 어디로 가세요?' })).toBeVisible();
  });
});
