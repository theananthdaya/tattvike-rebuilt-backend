import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getAllPracticeConfigurations,
  getPracticeConfigurationOverview,
  createPracticeConfiguration,
  updatePracticeConfiguration,
  deletePracticeConfiguration,
  bulkMapConfigurationToSubjects,
  getConfigurationUsage
} from '@/services/practiceConfigurationService';
import {
  UIPracticeConfiguration,
  UIPracticeConfigurationCreateRequest,
  UIPracticeConfigurationUpdateRequest,
  UIPracticeConfigurationOverview,
  UIPracticeConfigurationMapping,
  UILessonTopicMapping
} from '@/lib/types/uiModels';

/**
 * Custom hook for Practice Configuration Management
 * Handles CRUD operations and usage tracking for practice configurations
 * Uses React Query for data fetching and caching
 */
export function usePracticeConfiguration(platformTeacherId: string) {
  const queryClient = useQueryClient();

  /**
   * Get all practice configurations (optionally filtered by type)
   */
  const usePracticeConfigurations = (type?: 'Daily' | 'Exam') => {
    return useQuery<UIPracticeConfiguration[]>({
      queryKey: ['practice-configurations', platformTeacherId, type],
      queryFn: () => getAllPracticeConfigurations(platformTeacherId, type),
      enabled: !!platformTeacherId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Get practice configuration overview with usage statistics
   */
  const usePracticeConfigurationOverview = (configId: string | null | undefined) => {
    return useQuery<UIPracticeConfigurationOverview>({
      queryKey: ['practice-configuration-overview', platformTeacherId, configId],
      queryFn: () => getPracticeConfigurationOverview(platformTeacherId, configId!),
      enabled: !!platformTeacherId && !!configId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Get configuration usage mapping
   */
  const useConfigurationUsage = (configId: string | null | undefined) => {
    return useQuery<UILessonTopicMapping>({
      queryKey: ['practice-configuration-usage', platformTeacherId, configId],
      queryFn: () => getConfigurationUsage(platformTeacherId, configId!),
      enabled: !!platformTeacherId && !!configId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Create practice configuration mutation
   */
  const createConfigurationMutation = useMutation({
    mutationFn: (data: UIPracticeConfigurationCreateRequest) =>
      createPracticeConfiguration(platformTeacherId, data),
    onSuccess: () => {
      toast.success('Practice configuration created successfully');
      queryClient.invalidateQueries({ queryKey: ['practice-configurations', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to create practice configuration: ${error.message}`);
    }
  });

  /**
   * Update practice configuration mutation
   */
  const updateConfigurationMutation = useMutation({
    mutationFn: ({ configId, updates }: { configId: string; updates: UIPracticeConfigurationUpdateRequest }) =>
      updatePracticeConfiguration(platformTeacherId, configId, updates),
    onSuccess: (_, variables) => {
      toast.success('Practice configuration updated successfully');
      queryClient.invalidateQueries({ queryKey: ['practice-configurations', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['practice-configuration-overview', platformTeacherId, variables.configId] });
      queryClient.invalidateQueries({ queryKey: ['practice-configuration-usage', platformTeacherId, variables.configId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update practice configuration: ${error.message}`);
    }
  });

  /**
   * Delete practice configuration mutation
   */
  const deleteConfigurationMutation = useMutation({
    mutationFn: (configId: string) => deletePracticeConfiguration(platformTeacherId, configId),
    onSuccess: () => {
      toast.success('Practice configuration deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['practice-configurations', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete practice configuration: ${error.message}`);
    }
  });

  /**
   * Bulk map configuration to subjects mutation
   */
  const bulkMapToSubjectsMutation = useMutation({
    mutationFn: ({ configId, subjectIds }: { configId: string; subjectIds: string[] }) =>
      bulkMapConfigurationToSubjects(platformTeacherId, configId, subjectIds),
    onSuccess: (_, variables) => {
      toast.success(`Practice configuration mapped to ${variables.subjectIds.length} subject(s) successfully`);
      queryClient.invalidateQueries({ queryKey: ['practice-configuration-overview', platformTeacherId, variables.configId] });
      queryClient.invalidateQueries({ queryKey: ['practice-configuration-usage', platformTeacherId, variables.configId] });
      queryClient.invalidateQueries({ queryKey: ['subject-management-overview', platformTeacherId] });
      queryClient.invalidateQueries({ queryKey: ['board-subject-overview', platformTeacherId] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to map practice configuration: ${error.message}`);
    }
  });

  return {
    // Query hooks
    usePracticeConfigurations,
    usePracticeConfigurationOverview,
    useConfigurationUsage,
    
    // Mutations
    createConfiguration: createConfigurationMutation.mutate,
    updateConfiguration: updateConfigurationMutation.mutate,
    deleteConfiguration: deleteConfigurationMutation.mutate,
    bulkMapToSubjects: bulkMapToSubjectsMutation.mutate,
    
    // Mutation states
    isCreating: createConfigurationMutation.isPending,
    isUpdating: updateConfigurationMutation.isPending,
    isDeleting: deleteConfigurationMutation.isPending,
    isBulkMapping: bulkMapToSubjectsMutation.isPending,
    
    // Mutation errors
    createError: createConfigurationMutation.error,
    updateError: updateConfigurationMutation.error,
    deleteError: deleteConfigurationMutation.error,
    bulkMapError: bulkMapToSubjectsMutation.error,
    
    // Full mutation objects (for advanced usage)
    createConfigurationMutation,
    updateConfigurationMutation,
    deleteConfigurationMutation,
    bulkMapToSubjectsMutation
  };
}

