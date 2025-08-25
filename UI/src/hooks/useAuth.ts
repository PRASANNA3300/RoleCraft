import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authAPI } from '../services/api';
import { LoginCredentials } from '../types/auth';

export const AUTH_QUERY_KEY = 'auth';

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authAPI.login(credentials.email, credentials.password),
    onSuccess: (data) => {
      // Store token
      localStorage.setItem('accessToken', data.token);

      // Convert API user to frontend user format
      const userData = {
        id: data.user.id.toString(),
        email: data.user.email,
        name: `${data.user.firstName} ${data.user.lastName}`,
        role: data.user.role.toLowerCase(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Update auth cache
      queryClient.setQueryData([AUTH_QUERY_KEY, 'user'], userData);
      queryClient.invalidateQueries({ queryKey: [AUTH_QUERY_KEY] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // Mock logout - just simulate delay
      await new Promise(resolve => setTimeout(resolve, 300));
    },
    onSuccess: () => {
      // Clear tokens
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');

      // Clear all caches
      queryClient.clear();
    },
    onError: () => {
      // Clear tokens even if logout fails
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      queryClient.clear();
    },
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: [AUTH_QUERY_KEY, 'user'],
    queryFn: async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) throw new Error('No token found');

      // Decode JWT token to get user info
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        id: payload.nameid,
        email: payload.email,
        name: `${payload.FirstName} ${payload.LastName}`,
        role: payload.role.toLowerCase(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    },
    enabled: !!localStorage.getItem('accessToken'),
    retry: false,
  });
}