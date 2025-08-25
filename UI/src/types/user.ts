export interface UserProfile {
  id: string;
  email: string;
  name: string;
  username: string;
  firstName: string;
  lastName: string;
  role: 'superadmin' | 'admin' | 'manager' | 'staff' | 'customer';
  avatar?: string;
  phone?: string;
  department?: string;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserData {
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  password: string;
  roleId: string;
  phone?: string;
  department?: string;
  isActive?: boolean;
}

export interface UpdateUserData extends Partial<Omit<CreateUserData, 'password'>> {
  id: string;
  password?: string;
}

export interface UserFilters {
  role?: string;
  isActive?: boolean;
  search?: string;
  department?: string;
}