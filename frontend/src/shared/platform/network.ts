/** 기기가 인터넷에 연결되어 있는지. 연결되어 있어도 서버에 닿는다는 뜻은 아니다. */
export const network = {
  isOnline: () => navigator.onLine,
  subscribe: (listener: () => void) => {
    window.addEventListener('online', listener);
    window.addEventListener('offline', listener);
    return () => {
      window.removeEventListener('online', listener);
      window.removeEventListener('offline', listener);
    };
  },
};
