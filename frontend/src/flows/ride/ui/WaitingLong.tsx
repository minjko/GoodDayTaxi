import { useEffect, useState, type ReactNode } from 'react';

const LONG_MS = 60_000;

/** 보통 몇 초면 끝나는 단계가 1분을 넘으면 빠져나갈 방법을 보여 준다. */
export function WaitingLong({ since, children }: { since: Date; children: ReactNode }) {
  const [isLong, setIsLong] = useState(false);
  useEffect(() => {
    const left = Math.max(0, since.getTime() + LONG_MS - Date.now());
    const timer = setTimeout(() => setIsLong(true), left);
    return () => clearTimeout(timer);
  }, [since]);
  return isLong && children;
}
