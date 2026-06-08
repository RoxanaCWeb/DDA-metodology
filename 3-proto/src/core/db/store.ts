import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MOCK_USERS } from "@/mock/users.mock";

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
  createdAt: string | Date;
}

interface AppDatabase {
  users: User[];
  addUser: (user: User) => void;
  updateUser: (id: string, data: Partial<User>) => void;
  deleteUser: (id: string) => void;
  reset: () => void;
}

export const useDb = create<AppDatabase>()(
  persist(
    (set) => ({
      users: MOCK_USERS,
      addUser: (user) => set((state) => ({ users: [...state.users, user] })),
      updateUser: (id, data) =>
        set((state) => ({
          users: state.users.map((u) => (u.id === id ? { ...u, ...data } : u)),
        })),
      deleteUser: (id) =>
        set((state) => ({ users: state.users.filter((u) => u.id !== id) })),
      reset: () => set({ users: MOCK_USERS }),
    }),
    {
      name: "app-db",
    }
  )
);
