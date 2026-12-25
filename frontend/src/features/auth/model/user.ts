import { z } from 'zod';

/** 새 화면을 쓸 수 있는 역할. 관리자 화면은 아직 없다. */
export const roleSchema = z.enum(['PASSENGER', 'DRIVER']);
export type Role = z.infer<typeof roleSchema>;

export const userSchema = z.object({ id: z.string().min(1), role: roleSchema });
export type User = z.infer<typeof userSchema>;

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}
