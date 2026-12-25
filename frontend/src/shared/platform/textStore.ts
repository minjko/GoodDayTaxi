/** 문자열 하나를 보관하는 포트. 스토어 앱으로 옮기면 어댑터만 바꾼다. */
export interface TextStore {
  read(): string | null;
  write(value: string): void;
  clear(): void;
}

/**
 * 탭을 닫으면 지워지는 보관소.
 * 브라우저가 저장을 막으면 메모리에만 둔다. 그때는 새로고침하면 다시 로그인해야 한다.
 */
export function createTabStore(key: string): TextStore {
  let fallback: string | null = null;

  return {
    read() {
      try {
        return sessionStorage.getItem(key) ?? fallback;
      } catch {
        return fallback;
      }
    },
    write(value) {
      try {
        sessionStorage.setItem(key, value);
        fallback = null;
      } catch {
        fallback = value;
      }
    },
    clear() {
      fallback = null;
      try {
        sessionStorage.removeItem(key);
      } catch {
        // 저장할 수 없는 브라우저에는 지울 값도 없다.
      }
    },
  };
}
