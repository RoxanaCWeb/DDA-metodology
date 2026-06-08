export const ROLES = {
  ADMIN: "ADMIN",
  USER: "USER",
  MANAGER: "MANAGER",
  GUEST: "GUEST",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  initials: string;
  avatar?: string;
}

// Mock user - reemplazar con API real
export const MOCK_USER: User = {
  id: "1",
  name: "Usuario Admin",
  email: "admin@example.com",
  role: ROLES.ADMIN,
  initials: "UA",
};
