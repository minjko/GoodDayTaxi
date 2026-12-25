import { z } from 'zod';

/** 빌드할 때 정해지는 설정값을 읽는 유일한 곳이다. 잘못된 값이면 시작할 때 바로 실패한다. */
const schema = z.object({
  apiBaseUrl: z
    .string()
    .default('')
    .refine((value) => value === '' || isSafeOrigin(value), {
      error: 'VITE_API_BASE_URL은 비우거나 https 주소만 쓴다. 경로는 넣지 않는다.',
    }),
  routerMode: z.enum(['hash', 'history']).default('hash'),
  basePath: z.string().startsWith('/').endsWith('/'),
});

function isSafeOrigin(value: string): boolean {
  try {
    const url = new URL(value);
    const isLocal = url.protocol === 'http:' && url.hostname === 'localhost';
    return (url.protocol === 'https:' || isLocal) && url.origin === value;
  } catch {
    return false;
  }
}

export type AppConfig = z.infer<typeof schema>;

export function parseConfig(env: {
  VITE_API_BASE_URL?: string | undefined;
  VITE_ROUTER_MODE?: string | undefined;
  BASE_URL: string;
}): AppConfig {
  return schema.parse({
    apiBaseUrl: env.VITE_API_BASE_URL,
    routerMode: env.VITE_ROUTER_MODE || undefined,
    basePath: env.BASE_URL,
  });
}

export const config = parseConfig(import.meta.env);
