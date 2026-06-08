import type { ReactNode } from "react";
import { usePermissions } from "@/core/hooks/usePermissions";
import type { Permission } from "@/core/config/permissions";

// Assuming Permission type is exported from wherever config is defined,
// if not we might need to imply it or import it.
// For now, using string to be generic, but ideally should be imported.
// We will try to infer or check where Permission is defined.
// Based on previous reads, permissions might be just strings.

interface CanProps {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Component to conditionally render children based on user permissions.
 *
 * @example
 * <Can permission="USERS_CREATE" fallback={<span>Restricted</span>}>
 *   <Button>Add User</Button>
 * </Can>
 */
export function Can({ permission, children, fallback = null }: CanProps) {
  const { hasPermission } = usePermissions();

  if (!hasPermission(permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
