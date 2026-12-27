import { act, render, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PaymentWidget } from '@/shared/platform/paymentWidget';
import { fakeRideBackend, type FakeRideBackend } from '@/test/fakeRideBackend';
import { AppProviders } from './AppProviders';
import { createServices } from './createServices';
import { routeObjects } from './router';

/** 화면이 서버에 다시 묻는 간격이 지나게 한다. */
const wait = (ms = 3100) => act(() => vi.advanceTimersByTimeAsync(ms));

const widget = {
  open: vi.fn<PaymentWidget['open']>(),
  pay: vi.fn(() => Promise.resolve('canceled' as const)),
};

async function openApp(role: 'PASSENGER' | 'DRIVER') {
  const services = createServices({ apiBaseUrl: '' }, widget);
  await services.session.login({ email: role, password: 'x' });
  const router = createMemoryRouter(routeObjects, { initialEntries: ['/'] });
  const { container } = render(
    <AppProviders services={services}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  await wait(10);
  const view = within(container);
  const user = userEvent.setup({
    advanceTimers: (ms) => vi.advanceTimersByTimeAsync(ms),
  });
  const click = async (element: HTMLElement) => {
    await user.click(element);
    await wait(10);
  };
  return {
    services,
    view,
    see: (text: string | RegExp) => expect(view.getByText(text)).toBeInTheDocument(),
    press: (name: string | RegExp) => click(view.getByRole('button', { name })),
    follow: (name: string | RegExp) => click(view.getByRole('link', { name })),
    choose: (name: string) => click(view.getByRole('radio', { name })),
    type: (label: string, value: string) => user.type(view.getByLabelText(label), value),
  };
}
type App = Awaited<ReturnType<typeof openApp>>;

async function call(passenger: App) {
  await passenger.follow(/택시 부르기/);
  await passenger.type('출발지', '홍대입구역');
  await passenger.type('도착지', '합정역');
  await passenger.press('택시 부르기');
}

/** 호출부터 기사가 운행을 끝낼 때까지 */
async function rideToFare(passenger: App, driver: App) {
  await call(passenger);
  passenger.see('기사님을 찾고 있어요');

  await wait();
  await driver.follow(/홍대입구역/);
  await driver.press('콜 받기');
  driver.see('운행을 준비하고 있어요');

  await wait();
  passenger.see('곧 배정돼요');
  await wait();
  passenger.see('기사님이 배정됐어요');

  await driver.press('운행 시작');
  await wait();
  passenger.see('도착지로 가고 있어요');

  passenger.see('12가 3456');
  await driver.press('도착했어요');
  await driver.type('이동 거리(km)', '3.5');
  await driver.type('운행 시간(분)', '12');
  await driver.press('운행 종료하기');
  driver.see('요금을 계산하고 있어요');

  await wait();
  await wait();
  driver.see('요금은 7,940원이에요');
  passenger.see(/7,940원이에요/);
}

describe('호출부터 결제까지', () => {
  let server: FakeRideBackend;
  beforeEach(() => {
    vi.useFakeTimers();
    // 화면 시험 도구는 jest의 가짜 시계만 알아본다. 없으면 버튼을 누를 때 멈춘다.
    vi.stubGlobal('jest', {
      advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms),
    });
    vi.setSystemTime(new Date('2026-12-25T09:00:00Z'));
    server = fakeRideBackend();
    widget.pay.mockClear();
    widget.open.mockReset().mockResolvedValue({ pay: widget.pay, close: () => Promise.resolve() });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('현금으로 받으면 결제 방법을 바꾸고 확정한다', async () => {
    const passenger = await openApp('PASSENGER');
    const driver = await openApp('DRIVER');
    await rideToFare(passenger, driver);

    await driver.press('결제 방법을 골라 주세요');
    expect(server.sent('PUT', /payments/)).toHaveLength(0);
    await driver.choose('현금');
    await driver.press('현금 7,940원 받았어요');
    driver.see('콜을 기다리고 있어요');

    await wait();
    passenger.see('결제가 끝났어요');
    passenger.see('현금');
    passenger.see('7,940원');
    expect(server.sent('POST', /dispatches$/)).toHaveLength(1);
    expect(server.sent('PUT', /\/end$/)[0]?.body).toMatchObject({
      totalDistance: 3.5,
      totalDuration: 720,
    });
  });

  it('거절한 콜은 서버가 계속 보내도 다시 보이지 않는다', async () => {
    const passenger = await openApp('PASSENGER');
    const driver = await openApp('DRIVER');
    await call(passenger);
    await wait();
    await driver.follow(/홍대입구역/);
    await driver.press('거절');
    driver.see('콜을 기다리고 있어요');
    await wait();
    driver.see('콜을 기다리고 있어요');
    expect(server.sent('PATCH', /reject$/)).toHaveLength(1);
  });

  it('토스는 결제창에서 승인한 뒤 한 번만 확정한다', async () => {
    const passenger = await openApp('PASSENGER');
    const driver = await openApp('DRIVER');
    await rideToFare(passenger, driver);
    await driver.choose('승객 앱에서 토스로 결제');
    await driver.press('승객 앱으로 결제 요청');
    await driver.press('다음 콜 받기');
    driver.see('콜을 기다리고 있어요');

    await wait();
    await passenger.press('토스로 결제하기');
    await passenger.press('7,940원 결제하기');
    expect(widget.pay).toHaveBeenCalledWith(expect.objectContaining({ orderId: 'order-t1' }));

    // 결제창에서 승인하고 돌아온 상황
    passenger.services.ride.checkout.remember({
      paymentKey: 'k1',
      orderId: 'order-t1',
      amount: 7940,
    });
    await wait();
    await wait();
    passenger.see('결제가 끝났어요');
    const [confirm, ...rest] = server.sent('POST', /tosspay\/confirm$/);
    expect(rest).toHaveLength(0);
    expect(confirm?.headers['Idempotency-Key']).toBeTruthy();
  });

  it('쉬는 동안에는 콜을 묻지 않고, 다시 받겠다고 하면 묻는다', async () => {
    const driver = await openApp('DRIVER');
    await driver.press('쉬기');
    driver.see('지금은 쉬고 있어요');
    const asked = server.sent('GET', /pending$/).length;
    await wait();
    expect(server.sent('GET', /pending$/)).toHaveLength(asked);
    await driver.press('콜 받기');
    driver.see('콜을 기다리고 있어요');
  });

  it('최근에 간 곳을 누르면 도착지를 채운다', async () => {
    const passenger = await openApp('PASSENGER');
    const driver = await openApp('DRIVER');
    await rideToFare(passenger, driver);
    await driver.choose('현금');
    await driver.press('현금 7,940원 받았어요');
    await wait();
    await passenger.follow('홈으로');
    await passenger.follow(/최근에 간 곳/);
    expect(passenger.view.getByLabelText('도착지')).toHaveValue('합정역');
  });

  it('내지 않은 요금은 내역에서 마무리할 수 있고, 끝나면 내역에도 반영된다', async () => {
    const passenger = await openApp('PASSENGER');
    const driver = await openApp('DRIVER');
    await rideToFare(passenger, driver);
    await driver.choose('승객 앱에서 토스로 결제');
    await driver.press('승객 앱으로 결제 요청');
    await driver.press('다음 콜 받기');

    await driver.follow('결제 내역');
    driver.see('결제 대기');
    await driver.follow(/합정역/);
    await driver.choose('현금');
    await driver.press('현금 7,940원 받았어요');
    driver.see('결제 완료');
    driver.see('3.5km');

    await wait();
    await passenger.follow('홈으로');
    await passenger.follow('이용 내역');
    passenger.see('결제 완료');
    await passenger.follow(/합정역/);
    passenger.see('현금');
    passenger.see('12가 3456');
  });

  it('이름을 바꾸면 내 정보에 바로 보인다', async () => {
    const passenger = await openApp('PASSENGER');
    await passenger.follow('내 정보');
    await passenger.follow('이름과 번호 바꾸기');
    await passenger.type('이름', '아');
    await passenger.press('저장하기');
    passenger.see('김서연아');
    expect(server.sent('PATCH', /users\/me$/)[0]?.body).toEqual({
      name: '김서연아',
      phoneNumber: '010-0000-0000',
    });
  });

  it('인터넷이 끊기면 어느 화면에서든 알린다', async () => {
    const passenger = await openApp('PASSENGER');
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    act(() => void window.dispatchEvent(new Event('offline')));
    passenger.see('인터넷에 연결되어 있지 않아요.');
    vi.restoreAllMocks();
  });

  it('호출을 취소하면 다시 호출할 수 있다', async () => {
    const passenger = await openApp('PASSENGER');
    await call(passenger);
    await passenger.press('호출 취소');
    passenger.see('이용이 취소됐어요');
    await passenger.follow('다시 부르기');
    expect(passenger.view.getByLabelText('출발지')).toBeInTheDocument();
  });

  it('호출 응답을 못 받아도 서버에 만들어졌으면 이어 간다', async () => {
    const passenger = await openApp('PASSENGER');
    server.loseNextReply();
    await call(passenger);
    passenger.see('기사님을 찾고 있어요');
    expect(server.sent('POST', /dispatches$/)).toHaveLength(1);
  });

  it('연결이 끊겨도 마지막 단계를 남긴다', async () => {
    const passenger = await openApp('PASSENGER');
    await call(passenger);
    server.goOffline();
    await wait(10_000);
    passenger.see('기사님을 찾고 있어요');
    passenger.see(/연결이 불안정해요/);
  });

  it('로그아웃하면 앞사람의 이용 내역을 지운다', async () => {
    const passenger = await openApp('PASSENGER');
    await call(passenger);
    expect(passenger.services.queryClient.getQueryCache().getAll()).not.toHaveLength(0);
    act(() => passenger.services.session.logout());
    expect(passenger.services.queryClient.getQueryCache().getAll()).toHaveLength(0);
  });
});
