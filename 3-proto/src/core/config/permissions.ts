import { ROLES, type Role } from "./roles";

// 📝 Define aquí los permisos de tu aplicación
// Ejemplo: 'INVOICES_VIEW', 'USERS_EDIT', etc.
export const PERMISSIONS = {
  // Permiso básico de ejemplo
  ACCESS_DASHBOARD: "ACCESS_DASHBOARD",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

// 🛡️ Asigna permisos a cada Rol
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [ROLES.ADMIN]: [PERMISSIONS.ACCESS_DASHBOARD],
  [ROLES.MANAGER]: [PERMISSIONS.ACCESS_DASHBOARD],
  [ROLES.USER]: [PERMISSIONS.ACCESS_DASHBOARD],
  [ROLES.GUEST]: [],
};

// Helper para verificar permisos
export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
