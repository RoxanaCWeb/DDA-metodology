import { create } from "zustand";
import { persist, devtools } from "zustand/middleware";
import { MOCK_USER, type User, type Role } from "../config/roles";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
  switchRole: (role: Role) => void;
}

export const useAuth = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        user: MOCK_USER,
        isAuthenticated: true,
        login: (user) => set({ user, isAuthenticated: true }),
        logout: () => set({ user: null, isAuthenticated: false }),
        switchRole: (role) =>
          set((state) => ({
            user: state.user ? { ...state.user, role } : null,
          })),
      }),
      {
        name: "auth-storage",
      }
    ),
    { name: "AuthStore" }
  )
);
