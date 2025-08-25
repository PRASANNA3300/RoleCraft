import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UserProfile, CreateUserData, UpdateUserData, UserFilters } from '../types/user';
import { usersAPI } from '../services/api';

export const USERS_QUERY_KEY = 'users';

// Real API functions
const getUsers = async (filters?: UserFilters): Promise<UserProfile[]> => {
  const response = await usersAPI.getAll();
  return response.map((user: any) => ({
    id: user.id.toString(),
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    role: user.role.toLowerCase(),
    department: user.department || 'General',
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName
  }));
};

const getUser = async (id: string): Promise<UserProfile> => {
  const user = await usersAPI.getById(id);
  return {
    id: user.id,
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    role: user.role.toLowerCase(),
    department: user.department || 'General',
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName
  };
};

const createUser = async (data: CreateUserData): Promise<UserProfile> => {
  const response = await usersAPI.create({
    username: data.username,
    email: data.email,
    password: data.password,
    firstName: data.firstName,
    lastName: data.lastName,
    roleId: parseInt(data.roleId),
    isActive: data.isActive ?? true
  });

  // API returns user data directly, not wrapped in { data: ... }
  return {
    id: response.id.toString(),
    name: `${response.firstName} ${response.lastName}`,
    email: response.email,
    role: response.role.toLowerCase(),
    department: response.department || 'General',
    isActive: response.isActive,
    createdAt: response.createdAt,
    updatedAt: response.updatedAt || response.createdAt,
    username: response.username,
    firstName: response.firstName,
    lastName: response.lastName
  };
};

const updateUser = async (data: UpdateUserData): Promise<UserProfile> => {
  const response = await usersAPI.update(data.id, {
    username: data.username,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    roleId: data.roleId ? parseInt(data.roleId) : undefined,
    isActive: data.isActive,
    ...(data.password && { password: data.password })
  });

  // API returns user data directly, not wrapped in { data: ... }
  return {
    id: response.id.toString(),
    name: `${response.firstName} ${response.lastName}`,
    email: response.email,
    role: response.role.toLowerCase(),
    department: response.department || 'General',
    isActive: response.isActive,
    createdAt: response.createdAt,
    updatedAt: response.updatedAt || response.createdAt,
    username: response.username,
    firstName: response.firstName,
    lastName: response.lastName
  };
};

const deleteUser = async (id: string): Promise<void> => {
  await usersAPI.delete(id);
};

export function useUsers(filters?: UserFilters) {
  return useQuery({
    queryKey: [USERS_QUERY_KEY, filters],
    queryFn: () => getUsers(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: [USERS_QUERY_KEY, id],
    queryFn: () => getUser(id),
    enabled: !!id,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUserData) => createUser(data),
    onSuccess: (newUser) => {
      // Optimistic update: Add the new user to the cache
      queryClient.setQueryData<UserProfile[]>([USERS_QUERY_KEY], (old) => {
        return old ? [newUser, ...old] : [newUser];
      });

      // Invalidate and refetch users list
      queryClient.invalidateQueries({ queryKey: [USERS_QUERY_KEY] });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateUserData) => updateUser(data),
    onSuccess: (updatedUser) => {
      // Optimistic update: Update the specific user in the cache
      queryClient.setQueryData([USERS_QUERY_KEY, updatedUser.id], updatedUser);

      // Update the user in the users list
      queryClient.setQueryData<UserProfile[]>([USERS_QUERY_KEY], (old) => {
        return old?.map((user) =>
          user.id === updatedUser.id ? updatedUser : user
        );
      });

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: [USERS_QUERY_KEY] });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: (_, deletedId) => {
      // Optimistic update: Remove the user from the cache
      queryClient.setQueryData<UserProfile[]>([USERS_QUERY_KEY], (old) => {
        return old?.filter((user) => user.id !== deletedId);
      });

      // Remove the specific user from the cache
      queryClient.removeQueries({ queryKey: [USERS_QUERY_KEY, deletedId] });

      // Invalidate users list
      queryClient.invalidateQueries({ queryKey: [USERS_QUERY_KEY] });
    },
  });
}