export const PERMISSIONS = {
  // Dashboard
  VIEW_DASHBOARD: 'dashboard.view',
  
  // Products
  VIEW_PRODUCTS: 'products.view',
  CREATE_PRODUCTS: 'products.create',
  UPDATE_PRODUCTS: 'products.update',
  DELETE_PRODUCTS: 'products.delete',
  
  // Users
  VIEW_USERS: 'users.view',
  CREATE_USERS: 'users.create',
  UPDATE_USERS: 'users.update',
  DELETE_USERS: 'users.delete',
  
  // System
  MANAGE_SYSTEM: 'system.manage',
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  superadmin: Object.values(PERMISSIONS),
  admin: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.CREATE_PRODUCTS,
    PERMISSIONS.UPDATE_PRODUCTS,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.CREATE_USERS,
    PERMISSIONS.UPDATE_USERS,
  ],
  manager: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.UPDATE_PRODUCTS,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.UPDATE_USERS,
  ],
  staff: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.VIEW_USERS,
  ],
  customer: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_PRODUCTS,
  ],
};

export const hasPermission = (userRole: string, permission: Permission): boolean => {
  // SuperAdmin has all permissions
  if (userRole === 'superadmin') {
    return true;
  }

  const rolePermissions = ROLE_PERMISSIONS[userRole] || [];
  return rolePermissions.includes(permission);
};

export const hasAnyRole = (userRole: string, roles: string | string[]): boolean => {
  // SuperAdmin has access to everything
  if (userRole === 'superadmin') {
    return true;
  }

  const roleArray = Array.isArray(roles) ? roles : [roles];
  return roleArray.includes(userRole);
};