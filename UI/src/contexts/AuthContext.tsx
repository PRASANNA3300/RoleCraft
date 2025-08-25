import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, AuthContextType, LoginCredentials } from '../types/auth';
import { authAPI } from '../services/api';
import { hasPermission, hasAnyRole, Permission } from '../lib/permissions';

interface UserPermission {
  menuId: number;
  menuName: string;
  canCreate: boolean;
  canRead: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userPermissions, setUserPermissions] = useState<UserPermission[]>([]);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const fetchUserPermissions = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const response = await fetch('http://localhost:5014/api/menu/permissions', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const permissions = await response.json();
        setUserPermissions(permissions);
      }
    } catch (error) {
      console.error('Failed to fetch user permissions:', error);
    }
  };

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (token) {
        // For now, we'll decode the token to get user info
        // In a real app, you might want to call a /me endpoint
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userData: User = {
          id: payload.nameid,
          email: payload.email,
          name: `${payload.FirstName} ${payload.LastName}`,
          role: payload.role.toLowerCase() as 'superadmin' | 'admin' | 'manager' | 'staff' | 'customer',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        setUser(userData);

        // Fetch user permissions from database
        await fetchUserPermissions();
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await authAPI.login(credentials.email, credentials.password);

      localStorage.setItem('accessToken', response.token);

      // Convert API user to frontend user format
      const userData: User = {
        id: response.user.id.toString(),
        email: response.user.email,
        name: `${response.user.firstName} ${response.user.lastName}`,
        role: response.user.role.toLowerCase() as 'superadmin' | 'admin' | 'manager' | 'staff' | 'customer',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setUser(userData);

      // Fetch user permissions after login
      await fetchUserPermissions();
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
    setUserPermissions([]);
  };

  const hasPermissionCheck = (permission: string): boolean => {
    if (!user) return false;

    // SuperAdmin has all permissions
    if (user.role === 'superadmin') return true;

    // For database-driven permissions, check the actual permissions from API
    if (userPermissions.length > 0) {
      // Map permission strings to menu names and actions
      const permissionMap: Record<string, { menuName: string; action: keyof UserPermission }> = {
        'products.view': { menuName: 'Product', action: 'canRead' },
        'products.create': { menuName: 'Product', action: 'canCreate' },
        'products.update': { menuName: 'Product', action: 'canUpdate' },
        'products.delete': { menuName: 'Product', action: 'canDelete' },
        'users.view': { menuName: 'User', action: 'canRead' },
        'users.create': { menuName: 'User', action: 'canCreate' },
        'users.update': { menuName: 'User', action: 'canUpdate' },
        'users.delete': { menuName: 'User', action: 'canDelete' },
        'dashboard.view': { menuName: 'Dashboard', action: 'canRead' },
      };

      const permissionInfo = permissionMap[permission];
      if (permissionInfo) {
        const menuPermission = userPermissions.find(p => p.menuName === permissionInfo.menuName);
        if (menuPermission) {
          return menuPermission[permissionInfo.action];
        }
      }
    }

    // Fallback to static permissions if dynamic permissions not loaded
    return hasPermission(user.role, permission as Permission);
  };

  const hasRoleCheck = (roles: string | string[]): boolean => {
    return user ? hasAnyRole(user.role, roles) : false;
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    hasPermission: hasPermissionCheck,
    hasRole: hasRoleCheck,
    refreshPermissions: fetchUserPermissions,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}