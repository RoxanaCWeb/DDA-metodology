import { ROLES } from "@/core/config/roles";

export const MOCK_USERS = [
  {
    id: "1",
    name: "Juan Pérez",
    email: "juan@example.com",
    role: ROLES.ADMIN,
    initials: "JP",
    createdAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    name: "María González",
    email: "maria@example.com",
    role: ROLES.USER,
    initials: "MG",
    createdAt: new Date("2024-02-20"),
  },
  {
    id: "3",
    name: "Carlos Ruiz",
    email: "carlos@example.com",
    role: ROLES.MANAGER,
    initials: "CR",
    createdAt: new Date("2024-03-10"),
  },
];
