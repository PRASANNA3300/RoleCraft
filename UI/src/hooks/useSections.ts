import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sectionsAPI } from '../services/api';
import { Section, CreateSectionDto, UpdateSectionDto } from '../types/section';

// Query keys
export const sectionKeys = {
  all: ['sections'] as const,
  active: ['sections', 'active'] as const,
  detail: (id: number) => ['sections', id] as const,
};

// Get all sections (SuperAdmin only)
export const useSections = () => {
  return useQuery({
    queryKey: sectionKeys.all,
    queryFn: sectionsAPI.getAll,
  });
};

// Get active sections
export const useActiveSections = () => {
  return useQuery({
    queryKey: sectionKeys.active,
    queryFn: sectionsAPI.getActive,
    retry: false, // Don't retry on failure
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });
};

// Get section by ID
export const useSection = (id: number) => {
  return useQuery({
    queryKey: sectionKeys.detail(id),
    queryFn: () => sectionsAPI.getById(id),
    enabled: !!id,
  });
};

// Create section mutation
export const useCreateSection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSectionDto) => sectionsAPI.create(data),
    onSuccess: () => {
      // Invalidate and refetch all section-related queries
      queryClient.invalidateQueries({ queryKey: sectionKeys.all });
      queryClient.invalidateQueries({ queryKey: sectionKeys.active });
      queryClient.invalidateQueries({ queryKey: ['menus'] });

      // Force immediate refetch
      queryClient.refetchQueries({ queryKey: sectionKeys.all });
      queryClient.refetchQueries({ queryKey: sectionKeys.active });
    },
    onError: (error) => {
      console.error('Create section error:', error);
    },
  });
};

// Update section mutation
export const useUpdateSection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateSectionDto }) =>
      sectionsAPI.update(id, data),
    onSuccess: (_, { id }) => {
      // Invalidate and refetch all section-related queries
      queryClient.invalidateQueries({ queryKey: sectionKeys.all });
      queryClient.invalidateQueries({ queryKey: sectionKeys.active });
      queryClient.invalidateQueries({ queryKey: sectionKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: ['menus'] });

      // Force immediate refetch
      queryClient.refetchQueries({ queryKey: sectionKeys.all });
      queryClient.refetchQueries({ queryKey: sectionKeys.active });
    },
    onError: (error) => {
      console.error('Update section error:', error);
    },
  });
};

// Delete section mutation
export const useDeleteSection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => sectionsAPI.delete(id),
    onSuccess: () => {
      // Invalidate all section-related queries
      queryClient.invalidateQueries({ queryKey: sectionKeys.all });
      queryClient.invalidateQueries({ queryKey: sectionKeys.active });
      queryClient.invalidateQueries({ queryKey: ['menus'] });

      // Force refetch all section queries immediately
      queryClient.refetchQueries({ queryKey: sectionKeys.all });
      queryClient.refetchQueries({ queryKey: sectionKeys.active });
    },
    onError: (error) => {
      console.error('Delete section error:', error);
    },
  });
};
