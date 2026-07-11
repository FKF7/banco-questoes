export type UserRole = 0 | 1;

export const USER_ROLE = {
  STUDENT: 0,
  TEACHER: 1,
} as const;

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  birth_date: string;
  role: UserRole;
};